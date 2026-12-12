# Tek-Mortar — V17.1 Netlify Edition

*Formerly TileTek Mortar. The game is now named Tek-Mortar; TileTek remains the business the game promotes.*

GitHub-ready source for the Tek-Mortar HTML5 arcade game. Includes all six environments, the cinematic title screen, animated workers and visitors, hazards, wall progression, client reviews, personal scores, mobile controls, fullscreen, sharing and estimate CTA. The Python/SQLite server is replaced with Netlify Functions and site-wide Netlify Blobs. No separate server or database account is required for this design.

## Deploy from GitHub

1. Extract the ZIP into a new folder named `tek-mortar`. Open the folder containing `netlify.toml` in VS Code or your terminal. Do not commit the ZIP itself or put the repository one extra folder deep.
2. The target repository is <https://github.com/Elifnull/Tile_mortar_game>. It is currently empty, so the commands below push the first commit without any history to reconcile. Do not initialize it with a README, license or .gitignore.
3. In the extracted folder, run:

```sh
git init -b main
git add .
git commit -m "Tek-Mortar V17.1 Netlify Edition"
git remote add origin https://github.com/Elifnull/Tile_mortar_game.git
git push -u origin main
```

Authenticate with GitHub's supported authentication method (GitHub CLI, SSH or credential manager). If using GitHub's web upload instead, upload all extracted files and directories including `.gitignore`, preserving paths. Check that `netlify.toml` is at the repository root.

4. In Netlify (https://app.netlify.com), choose **Add new project → Import an existing project / Import a Git repository → GitHub**, authorize access to the repository, then select it. Use the settings in `netlify.toml`; if prompted:

| Setting | Value |
| --- | --- |
| Production branch | main |
| Base directory | leave blank (repository root) |
| Build command | npm run build |
| Publish directory | web |
| Functions directory | netlify/functions |
| Node.js version | 22 |

5. Deploy. Netlify installs the dependency, runs syntax checks and mocked storage tests, publishes `web/`, and bundles two serverless functions. Test the assigned `*.netlify.app` URL before using a custom domain. Check deployment logs if the build fails. No API key or secret needs to be entered into the repository: the signing secret is generated server-side and kept in Blobs on the first run. `@netlify/blobs` 10.7.13 was installed successfully and `package-lock.json` is committed, so Netlify builds from a locked dependency tree. Live Blobs service integration is still unverified; the first deploy remains a required verification step.

## Verify the deployment

- Load the game and start a job. Match a tile and repair a hazard. Confirm sound and pause.
- Visit `https://YOUR-SITE.netlify.app/api/scores` in a browser; it should return `{"scores":[]}` for a new store.
- Play a run, finish it, enter a nickname and submit. Confirm the leaderboard displays the score. Reload, verify persistence, and check that another browser sees the same score.
- If online services fail, local personal bests and local scores still work. Check the Netlify function logs and Blobs dashboard. Do not publish the signing key.
- Verify all six location transitions, four visitor encounters, mobile real devices, Firefox, Safari and Edge, fullscreen, and the estimate CTA. The supplied build tests do not cover these end-to-end paths.

## Put the game on the TileTek website

Once the Netlify site works, use Netlify's Domain management to add `mortar.tile-tek.com` (recommended example, not currently configured). Follow its DNS instructions at your existing DNS provider; do not change the main site's records or email settings. Wait for DNS and HTTPS certificate provisioning. Use the actual URL as a link or embed it:

```html
<iframe src="https://mortar.tile-tek.com/" title="Play Tek-Mortar"
  width="100%" style="display:block;aspect-ratio:16/9;border:0"
  allow="fullscreen" allowfullscreen loading="lazy"></iframe>
```

Before custom-domain setup, substitute your actual `netlify.app` URL. CSP allows framing on the game's own origin and the two TileTek main-site origins (`tile-tek.com` and `www.tile-tek.com`). If the parent website differs, deliberately add its exact HTTPS origin to `frame-ancestors` in `netlify.toml`.

## Site settings and analytics

Edit `web/js/config.js`: `leaderboard` enables online rankings; `analytics` is false by default; `shareUrl` uses the current deployment URL (set your canonical domain if desired); `contactUrl` defaults to `https://www.tile-tek.com/contact` (verify this link). Analytics events are emitted locally as `tekmortar:analytics` CustomEvents, and when enabled to `window.dataLayer`. Existing GA4/GTM hooks: `tekmortar_game_start`, `tekmortar_level_start`, `tekmortar_level_complete`, `tekmortar_game_over`, `tekmortar_score_shared`, `tekmortar_score_submitted`, `tekmortar_estimate_click`. No external tracking scripts or analytics account IDs are installed. Set up consent and configure tags separately, including appropriate CSP changes if using external scripts. An embedded game has its own window; configure analytics in that window or forward allowed events to the parent with strict origin validation. Never send nickname or token to analytics.

## Leaderboard implementation and limitations

- `POST /api/runs` issues a signed 24-hour token. `POST /api/scores` verifies the token, nickname, score, level, streak and elapsed-time plausibility. `GET /api/scores` exposes the top 20 scores only. Rate limits are defined in function configuration. Browser-origin checks are not a substitute for authentication.
- Netlify Blobs stores a signing key and one ranking record (`tek-mortar-v17` store, `signing-key` and `board` keys). Atomic conditional writes record token usage together with the ranking; used token IDs are pruned after 24 hours. Storage retains the best 100 submissions and at most 10,000 unexpired used tokens. On capacity or storage contention, the service returns a retryable error rather than weakening duplicate protection. No IP addresses are stored by this code (platform logs may differ). The same site's preview deploys may share this store; use a separate Netlify project for staging if you need isolation.
- The score is self-reported by the browser. This is a casual leaderboard, not verified anti-cheat. Do not use it for prize competitions without authoritative server-side validation. Set a moderation/retention policy, monitor usage and costs, and provide a way to remove inappropriate nicknames. Restricted administrators can inspect and edit the board through Netlify Blobs tooling; preserve the used-token map when editing. Keep the signing key private. The top 100 are retained until they are displaced or removed by an admin.
- To turn off public ranking, set `leaderboard:false` in config and remove/disable the two functions if you want the API unavailable. Gameplay and local scores remain intact.

## Local development

For gameplay only: `python3 -m http.server 8080 --directory web` then open `http://localhost:8080/`. Online ranking will fall back to local results because there is no functions runtime. For full integration use Netlify CLI (`npm install`, then `npx netlify-cli dev` after linking a staging project); check that Blobs is available in the local runtime. `npm run build` syntax-checks the game and runs the tests. Use `npm ci` on clean checkouts now that the lockfile exists. No compiled site output is necessary.

For future updates, commit the changes and `git push`. Netlify automatically builds the connected production branch unless automatic deployments are disabled.

## Repository layout

```
netlify.toml           # build, publish and caching config
package.json           # Node dependency and test scripts
netlify/functions/     # public API handlers (not static files)
netlify/lib/           # leaderboard logic
web/index.html         # game entry point
web/css/               # interface styles
web/js/                # engine and site settings
web/assets/            # optimized hashed images, animations, manifest
tests/                 # mocked storage API tests
```

Documentation: https://docs.netlify.com/start/quickstarts/deploy-from-repository/ ; https://docs.netlify.com/build/data-and-storage/netlify-blobs/ ; https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/
