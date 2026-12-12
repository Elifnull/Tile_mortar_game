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

## Mobile verification (2026-12-12)

Tested in headless Chrome with touch emulation, `is_mobile`, and device pixel ratio 2–3, at six viewports. Touch input (tap to select, tap/drag to place) works throughout; no JavaScript errors and no horizontal overflow in any case.

| Viewport | CSS px | Canvas | Tile | Landscape gate |
| --- | --- | --- | --- | --- |
| iPhone portrait | 393×852 | 393×221 | 23px | shown |
| iPhone landscape | 852×393 | 698×393 | 41px | hidden |
| Pixel portrait | 412×915 | 412×232 | 24px | shown |
| iPhone SE landscape | 667×375 | 666×375 | 39px | hidden |
| iPad portrait | 768×1024 | 768×432 | 45px | hidden |
| iPad landscape | 1024×768 | 1024×577 | 60px | hidden |

Findings and changes:

- Phone portrait was unplayable: the game rendered as a 221px-tall letterbox strip using about a quarter of the screen, with 23px tiles. The old rotate hint was a small toast pinned to the bottom that covered the tile tray and the repair tools it referred to, and the run timer kept counting down while the player could not reasonably play. The portrait title screen also had overlapping copy and colliding buttons.
- Phone portrait is now gated by a full-viewport overlay prompting the player to rotate. A run in progress is paused on entering portrait and resumed automatically on returning to landscape; a run the player paused themselves stays paused. Verified as a round trip: playing → portrait gives state `paused` with the overlay shown → landscape returns to state `playing` with the overlay hidden.
- The gate is deliberately scoped to coarse-pointer devices in portrait under 680 CSS px wide, so tablets are not blocked. iPad portrait renders 45px tiles and stays playable.
- During development the overlay inherited `transform:translateX(-50%)` from the superseded toast rule and sat half off-screen at x=-196. Fixed by resetting the transform; the overlay's bounding rect now matches the viewport exactly at [0, 0, 393, 852].
- The rotate icon is an inline SVG rather than a text glyph, which would have risked a missing-glyph box on iOS.
- The fullscreen button is hidden where neither `requestFullscreen` nor `webkitRequestFullscreen` exists, so iPhone Safari does not show a dead control. The existing graceful fallback message is unchanged.
- `touch-action:manipulation` was added to the interface buttons to suppress double-tap zoom delay.
- Audio needed no change: the AudioContext is created lazily inside `unlockAudio()` on the first sound, which is triggered from a user gesture, and is resumed when suspended. This satisfies iOS autoplay restrictions.
- Not covered by emulation and still worth checking on hardware: real iOS Safari and Android Chrome, the browser chrome's effect on available height in landscape, home-indicator and notch safe areas, and actual touch accuracy on 39–41px tiles.

## Landscape-only and mobile optimization (2026-12-12)

The gate is now landscape-only on every touch device, not just phones. Tablets are gated too, so iPad portrait shows the rotate prompt rather than a playable-but-unintended portrait layout.

Optimizations added:

- **Immersive start.** Starting a job on a touch device requests fullscreen and then `screen.orientation.lock('landscape')`. This reclaims the height the browser chrome occupies, which is the single biggest win for canvas size on a phone. Both calls fail silently where unsupported, so iPhone Safari (no Fullscreen API) is unaffected and desktop is untouched — the whole routine returns early unless the pointer is coarse.
- **Installable as a home-screen app.** `manifest.webmanifest` declares `display: fullscreen`, `orientation: landscape`, and the brand colors, with 192px and 512px icons plus a maskable entry. iOS ignores manifest icons, so an `apple-touch-icon` link and the `apple-mobile-web-app-*` meta tags are included as well. Installed, the game launches fullscreen in landscape with no browser chrome at all.
- **Icons** were drawn to match the game's own tile motif and are content-hashed like the other assets, so they sit correctly under the immutable `assets/ui/*` cache rule. The manifest itself is served `no-cache`, alongside `index.html`.
- **No overscroll.** `overscroll-behavior:none` and a transparent tap highlight stop iOS rubber-banding and the grey flash during tile drags.
- **Touch targets.** All four overlay controls now have a 44x44 CSS px effective hit area.

Two problems were found and fixed during this round, both by measurement rather than inspection:

- Enlarging the controls to 44px made them **overlap each other**. They had been placed with hand-tuned percentage offsets (`right: 1.1% / 4.4% / 10.6%`) that take no account of button width, so any width change collides them. They are now a real flex row (`#hudBar`) with a gap, which removes the class of bug rather than retuning the numbers.
- Enlarging them also pushed the controls over the canvas-drawn `LEVEL 1 / 6` label. The painted size is therefore back to its original 30px and only the *hit area* is expanded, via a centered pseudo-element. Verified with `elementFromPoint` at the four extremes of a 44px box around each control, after starting a job — an earlier version of this check probed while the title screen still covered the controls and produced a false failure.

Final state across six viewports, with the game actually running in the landscape cases: gate correct in all six, zero control overlaps, all four controls passing the 44px hit test, no page errors, and no failed requests other than the expected `501` on `POST /api/runs` from the static test server, which has no functions runtime and confirms the offline fallback.

Not reproducible under emulation and still outstanding: real iOS Safari and Android Chrome, whether `orientation.lock` is honoured on the target Android versions, home-screen install on both platforms, notch and home-indicator safe areas, and touch accuracy on 39-41px tiles.
