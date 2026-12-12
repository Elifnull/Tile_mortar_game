# V17.1 verification

## Original packaging run

- `npm run build` passed (game JS syntax plus four test cases covering empty board, submission, ranking, concurrent updates, duplicate token rejection, validation, origin, token expiry, score plausibility, top-20 display and bounded retention). Storage was an in-memory mock of the documented Blobs conditional-write interface.
- Both function entry points passed `node --check`. Netlify configuration parsed with Python tomllib. All referenced images were present. Original V17 assets were preserved (favicon renamed to hash its content).
- npm registry DNS access was blocked, so the SDK was not installed and no package-lock could be generated. Netlify's real bundling, rate limits, Blobs persistence and HTTPS integration were not exercised.
- Prior V17 desktop and simulated mobile tests were performed on the standalone version; they do not establish compatibility of the new deployment. This release changes the hosting layer, not core gameplay. No live Netlify or GitHub deployment, real-device test, analytics setup or domain setup occurred.

## Tek-Mortar rename verification (2026-12-12)

- The game was renamed from TileTek Mortar to Tek-Mortar. Changed: display copy and the page title, the stacked wordmark on the title screen and the canvas HUD sign, the `Tek-Mortar Legend` achievement and `TEK-MORTAR LEGEND` milestone, the share text and `navigator.share` title, the config global (`window.TILETEK_CONFIG` to `window.TEK_MORTAR_CONFIG`), the four `localStorage` keys (`tiletek-*` to `tekmortar-*`), the analytics prefix (`tiletek_` to `tekmortar_`) and CustomEvent name (`tekmortar:analytics`), the Netlify Blobs store (`tiletek-mortar-v17` to `tek-mortar-v17`), and the npm package name (`tek-mortar`).
- Deliberately unchanged: `tile-tek.com` and `www.tile-tek.com` links (`contactUrl`, `shareUrl` fallback), the `frame-ancestors` CSP origins, and all content-hashed asset filenames. TileTek is the business; Tek-Mortar is the game.
- `npm install` succeeded on Node 22.23.5. `@netlify/blobs` resolved to the pinned 10.7.13 with 0 reported vulnerabilities, and `package-lock.json` (lockfileVersion 3) was generated and is committed. This closes the earlier lockfile gap.
- `npm run build` passed after the rename: `node --check web/js/game.js` clean, 4 of 4 leaderboard tests passing against the in-memory storage mock.
- Still unverified, unchanged by the rename: real Netlify bundling, live Blobs persistence, rate-limit enforcement under the account plan, deployed end-to-end gameplay, and cross-browser and real-device testing.
- Because the `localStorage` keys and the Blobs store name changed, any personal bests, achievements or leaderboard entries recorded under the old names are not carried over. Nothing had been deployed, so there was no live data to migrate.
