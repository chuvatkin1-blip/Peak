# Cloudflare Pages

Run `node pages/build.mjs` from the repository root. The output is `pages/dist`. The output directory must be empty.

Upload the contents of that directory to the PEAK Pages project using Direct Upload. Include `_worker.js` so FatSecret requests are proxied on the site origin. The existing `peak-fatsecret` Worker retains its encrypted secrets and handles OAuth.

The GitHub Pages version continues to use the Worker directly. The Cloudflare build changes the bridge to use the site origin.
