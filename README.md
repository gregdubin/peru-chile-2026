# Peru + Chile, December 2026

Family itinerary site, served by GitHub Pages at https://cp2026.dubindevices.com

- `index.html` is the whole page (data + engine in one file). `img/` holds the photos.
- Built from the Claude artifact "Peru-Chile Winter 2026". The whole itinerary is encrypted. `index.html` is a password page: the itinerary inside it, the booking codes (`docs/secrets.bin`) and the tickets (`docs/*.bin`) are encrypted with AES-256-GCM, keyed from the trip password via PBKDF2-SHA256. The browser remembers the password after the first visit.
- Choices and notes made on this site save on each device only (they don't sync between phones).
- `robots.txt` and a `noindex` tag keep it out of search engines. The site is public to anyone with the link.

To update: ask Claude to rebuild the page and push it to this repo.

