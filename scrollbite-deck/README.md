# ScrollBite DECA deck: slide art

Each slide of the ScrollBite DECA Innovation Plan deck is one 1920x1080 image, built in HTML/CSS and rendered with headless Chromium.

- `slides/` rendered slides (placed full-bleed in the Google Slides deck)
- `src/` slide HTML, `base.css`, `a/` photos (stand-ins until the Flow food shots land), `shot.mjs` renderer

Render: `npm i puppeteer-core @sparticuz/chromium @fontsource/outfit @fontsource/jost @fontsource/dm-serif-display`, fix the font paths in `base.css`, then `node shot.mjs src/s01.html`.
