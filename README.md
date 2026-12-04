# The Christmas Gift Journey

A mobile-first, no-account Christmas gifting experience. Open `index.html` in a modern browser. No build step, backend, API key, database, or login is required.

## Experience
- Six-step flow: choose a Christmas role, recipient, meaningful gift, write a personal note, watch the delivery scene, and reveal a keepsake card.
- Six gift choices each have a distinct emblem, caption, and descriptive copy. Their previews are matched to three real, unfiltered Christmas gift photo finishes; the site never uses unrelated product photography or artificial hue filters.
- The delivery sequence includes a cinematic snowy village, moonlight, layered snowfall, a sleigh flight, and a gift-arrival reveal.
- The final card can be downloaded as a PNG.
- **Copy gift link** creates a personalised URL containing the selected role, recipient, gift, name, and message. Opening the link restores the finished card in the recipient's browser.
- The experience is simulated in the browser. It does not send a physical gift or notify the recipient.

## Files
- `index.html` — game screens and content
- `styles.css` — responsive design and animation
- `app.js` — choices, gift studio, delivery sequence, final card, PNG export and share links
- `wrangler.jsonc` — Cloudflare Workers static-assets deployment configuration

## Deploy
Deploy as a Cloudflare Worker with static assets from the repository root. From the project root run `npx wrangler deploy`. The Cloudflare account must already be authenticated with Wrangler (`npx wrangler login`).

## Visual assets
The photographic Christmas gift setting and winter village background are served from Unsplash image CDN URLs. The selected gift's emblem and copy are rendered locally by the site. No third-party product photography is used for the six virtual gift choices.
