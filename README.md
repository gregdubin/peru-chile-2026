# Peru + Chile, December 2026

Family itinerary site, served by GitHub Pages at https://cp2026.dubindevices.com

- `index.html` is the whole page (data + engine in one file). `img/` holds the photos.
- Built from the Claude artifact "Peru-Chile Winter 2026". Booking references, PINs and the insurance policy number are replaced with "[ref in private copy]" on this public site; the full details live in the private Claude version.
- Choices and notes made on this site save on each device only (they don't sync between phones).
- `robots.txt` and a `noindex` tag keep it out of search engines. The site is public to anyone with the link.

To update: ask Claude to rebuild the page and push it to this repo.

## Tickets and confirmations
`docs/*.bin` are the booking PDFs and screenshots, encrypted (AES-256-GCM, key from the trip password via PBKDF2-SHA256). Booking codes on the page are encrypted the same way (`docs/secrets.bin`). The page asks for the password once per device.
