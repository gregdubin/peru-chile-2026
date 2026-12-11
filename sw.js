// Offline copy of the trip site. Tickets/PDFs (docs/*.bin) stay online-only; saves go straight to the network.
var VER = "fb1dceb9c182", CORE = "core-" + VER, MEDIA = "media-v1";
var EXTRA = ["docs/secrets.bin", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
var IMGS = ["img/aguascalientes.jpg", "img/arcoiris.jpg", "img/barranco.jpg", "img/butterfly.jpg", "img/canopy.jpg", "img/ceiba.jpg", "img/cejar.jpg", "img/chinchero.jpg", "img/claylick.jpg", "img/cusco.jpg", "img/estancia.jpg", "img/frog.jpg", "img/larco.jpg", "img/lima.jpg", "img/limaplaza.jpg", "img/machupicchu.jpg", "img/maras.jpg", "img/miscanti.jpg", "img/moray.jpg", "img/ollantaytambo.jpg", "img/otters.jpg", "img/penguins.jpg", "img/piedrasrojas.jpg", "img/pisac.jpg", "img/qorikancha.jpg", "img/rainforest.jpg", "img/sacsayhuaman.jpg", "img/sanblas.jpg", "img/sandboard.jpg", "img/santiago.jpg", "img/sealions.jpg", "img/spa.jpg", "img/stars.jpg", "img/tambopata.jpg", "img/tatio.jpg", "img/templeluna.jpg", "img/toritos.jpg", "img/train.jpg", "img/valleluna.jpg", "img/valley.jpg", "img/valpo.jpg"];
var FONTS = ["https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=JetBrains+Mono:wght@500;700&display=swap", "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap", "https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&display=swap"];
function soft(p) { return p.catch(function () {}); }
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) {
    // the page itself is required; everything else is best effort
    return fetch("index.html", { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("index " + r.status);
      return Promise.all([c.put("index.html", r.clone()), c.put("./", r)]);
    }).then(function () {
      return Promise.all(EXTRA.map(function (u) { return soft(fetch(u, { cache: "no-store" }).then(function (r) { if (r.ok) return c.put(u, r); })); }));
    });
  }).then(function () {
    return caches.open(MEDIA).then(function (m) {
      var imgs = IMGS.map(function (u) { return soft(m.match(u).then(function (hit) { if (!hit) return fetch(u).then(function (r) { if (r.ok) return m.put(u, r); }); })); });
      var fonts = FONTS.map(function (u) {
        return soft(fetch(u, { mode: "cors" }).then(function (r) {
          if (!r.ok) return;
          return r.clone().text().then(function (css) {
            var files = (css.match(/url\((https:[^)]+)\)/g) || []).map(function (s) { return s.slice(4, -1); });
            return Promise.all([m.put(u, r)].concat(files.map(function (f) { return soft(m.match(f).then(function (hit) { if (!hit) return fetch(f, { mode: "cors" }).then(function (fr) { if (fr.ok) return m.put(f, fr); }); })); })));
          });
        }));
      });
      return Promise.all(imgs.concat(fonts));
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("core-") === 0 && k !== CORE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).then(function () {
    return self.clients.matchAll({ includeUncontrolled: true });
  }).then(function (cl) { cl.forEach(function (c) { c.postMessage({ type: "offline-ready", ver: VER }); }); }));
});
self.addEventListener("message", function (e) { if (e.data === "status") e.source && e.source.postMessage({ type: "offline-ready", ver: VER }); });
function netFirst(url, key, ms) {
  return caches.open(CORE).then(function (c) {
    var net = fetch(url, { cache: "no-store", credentials: "same-origin" }).then(function (r) { if (r && r.ok) { c.put(key, r.clone()); return r; } return null; }).catch(function () { return null; });
    var wait = new Promise(function (res) { setTimeout(function () { res(null); }, ms); });
    return Promise.race([net, wait]).then(function (r) {
      if (r) return r;
      return c.match(key).then(function (hit) { return hit || net.then(function (r2) { return r2 || fetch(url); }); });
    });
  });
}
function cacheFirst(req) {
  return caches.open(MEDIA).then(function (m) {
    return m.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) { if (r && r.ok) m.put(req, r.clone()); return r; });
    });
  });
}
self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var url = new URL(req.url), same = url.origin === self.location.origin;
  if (url.hostname === "api.github.com") return;
  if (req.mode === "navigate" || (same && (/\/$/.test(url.pathname) || /\/index\.html$/.test(url.pathname)))) { e.respondWith(netFirst(url.origin + url.pathname, "index.html", 3500)); return; }
  if (same && /\/docs\/secrets\.bin$/.test(url.pathname)) { e.respondWith(netFirst(req.url, "docs/secrets.bin", 3500)); return; }
  if (same && /\/docs\//.test(url.pathname)) return;
  if (same && /\/sw\.js$/.test(url.pathname)) return;
  if (same || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") e.respondWith(cacheFirst(req));
});
