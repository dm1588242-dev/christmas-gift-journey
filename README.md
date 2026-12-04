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


## Visual asset credits
The gift wrapping and winter village photographs are loaded from Unsplash and are marked free to use under the Unsplash License on their source pages:
- Red gift: https://unsplash.com/photos/a-red-gift-box-sitting-next-to-a-christmas-tree-lZQrAGIswWg
- Green gift presentation: https://unsplash.com/photos/skincare-products-in-green-gift-box-NHvpRPAW0D0
- Gold gift: https://unsplash.com/photos/gold-gift-box-with-red-ribbon-hqfTLapPwr0
- Blue gift: https://unsplash.com/photos/blue-gift-box-with-white-ribbon-HThOojXy4_4
- Snowy village: https://unsplash.com/photos/snowy-village-street-with-decorated-christmas-tree-at-dusk-1PWlPce_ng4

Images are requested at high resolution from Unsplash's image CDN. The site keeps the interaction and generated greeting card local to the browser.
