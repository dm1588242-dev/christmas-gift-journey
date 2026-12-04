# The Christmas Gift Journey

A mobile-first, no-account Christmas gifting experience. Open `index.html` in a modern browser. No build step, backend, API key, database, or login is required.

## Experience
- Six-step flow: choose a Christmas role, recipient, meaningful gift, wrapping, personal note, delivery scene, and keepsake card.
- Six gift choices each have a distinct emblem, title, and descriptive copy.
- The wrapping atelier renders its gift illustration locally as SVG. Paper colours and patterns (crimson, forest green, champagne gold, midnight blue) and ribbon finishes (gold satin, winter silver, holly red) update immediately without external photo dependencies or fragile image masks.
- The delivery sequence includes a cinematic snowy setting, moonlight, layered snowfall, a choreographed sleigh flight, a parachute gift descent, a sparkling landing, and a delivery-complete reveal.
- The final card can be downloaded as a PNG.
- **Copy gift link** creates a personalised URL containing the selected role, recipient, gift, name, wrapping, ribbon, and message. Opening the link restores the finished card in the recipient's browser.
- The experience is simulated in the browser. It does not send a physical gift or notify the recipient.

## Files
- `index.html` — game screens and content
- `styles.css` — responsive design and animation
- `app.js` — choices, live gift renderer, delivery sequence, final card, PNG export and share links
- `assets/wrapping-scene.webp` — retained project asset
- `wrangler.jsonc` — Cloudflare Workers static-assets deployment configuration

## Deploy
This repository includes a Wrangler static-assets configuration. To deploy as a Cloudflare Worker, run `npx wrangler deploy` from the project root after authenticating with `npx wrangler login`. If the project is hosted as Cloudflare Pages with Git integration, pushing to the connected production branch should trigger its configured Pages deployment.

## Visual assets
The wrapping atelier illustration is generated locally in SVG so every paper and ribbon selection is deterministic and works without a third-party image request. The winter delivery backdrop may use an external image CDN; snowfall, lighting, sleigh movement, and the final gift reveal are styled by the site.
