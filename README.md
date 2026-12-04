# The Christmas Gift Journey

A mobile-first, no-account Christmas gifting mini-game. Open `index.html` in a modern browser. No build step, backend, API key, database, or login is required.

## Files
- `index.html` — game screens and content
- `styles.css` — responsive design and animation
- `app.js` — choices, gift wrapping, delivery sequence, final card, PNG export and sharing

## Card sharing
- The final card can be exported as a PNG image.
- Supported mobile browsers can share the PNG directly; other browsers download it for manual sharing.
- Delivery is a simulated in-page animation. It does not send a physical gift or notify the recipient.

## Deploy
Deploy as a Cloudflare Worker with static assets from the repository root. The `wrangler.jsonc` file is included. From the project root run `npx wrangler deploy`. The Cloudflare account must already be authenticated with Wrangler (`npx wrangler login`).

<!-- Cloudflare production redeploy trigger: 2026-12-03. -->
