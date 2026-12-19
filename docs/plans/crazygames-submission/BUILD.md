# CrazyGames build

The upload for CrazyGames: the game as a folder of static files, zipped. Built and tested on 2026-12-19. Nothing has been uploaded or submitted. The experiment it serves is E3 in docs/experiments.md.

## Build it

```
npm run build:crazygames            # runs next build, then packages
npm run build:crazygames -- --reuse # packages the .next build already on disk
```

Output, ignored by git:

- `dist/crazygames/memory-chess/` holds the game. Open `index.html` from a web server, not from disk.
- `dist/crazygames/memory-chess-crazygames.zip` is what you upload, with `index.html` at its root.

The script fails if the build breaks a CrazyGames limit or would not load from a folder: over 1,500 files, over 20 MB unpacked, a root path (`/_next/`, `/pieces/`, `/sounds/`) left in the page or the code, or a script or stylesheet from any host but `sdk.crazygames.com`.

On 2026-12-19 it gave 203 files, 4.3 MB unpacked and a 2.6 MB zip. CrazyGames allows 1,500 files and a 50 MB initial download, and 20 MB to be shown on their mobile homepage.

Next 16.4.3 sometimes ends `next build` with a `SecurityFatalError` that recommends an upgrade, after the pages are built. Run the command again. The upgrade itself is separate work for the owner to decide.

## What the build is

It is the site's `/portal` page, which PR #318 made for portals: the game with no footer, no outbound links, no share button, no ads, no analytics and English only. The script takes Next's prerendered `/portal` HTML and changes four things.

1. Every path becomes relative, so the game loads from whatever folder CrazyGames serves it from. That covers the page's tags, webpack's public path (`.p="/_next/"`), the game's piece and sound paths, and font `url()`s in the stylesheets. Next's own code finds its folder from its script's address, so it is left alone.
2. The page head loads the CrazyGames SDK v3 (`https://sdk.crazygames.com/crazygames-sdk-v3.js`) and starts it once the body exists.
3. A request to the site's `/api/` fails at once, as it would offline. The zip carries no server.
4. With no server, the result screen leaves out what needs one: the leaderboard line ("Claim your spot" and "Submit your score"), the play counter and the first-game feedback form.

It carries all of `_next/static` (every page's code, since the game loads some chunks lazily), `public/pieces`, `public/sounds` and the favicon.

The site is unchanged. `CrazyGamesReport`, in the `/portal` page, acts only when the build's head script has set `window.memoryChessCrazyGames`, which no page of the site does, and `useHasServer()` is true everywhere but the zip. A page-by-page comparison of the prerendered HTML against the base branch's build found no change beyond chunk names, build timestamps on the daily pages and the order Next flushes a few article pages; the `/game` pages carry 437 more bytes of script and every other page the same, give or take 2 bytes.

## SDK calls

| Call | When |
| --- | --- |
| `init()` | Page body parsed. |
| `game.loadingStart()` | SDK ready, on CrazyGames or a local test address. |
| `game.loadingStop()` | The game is on screen (`CrazyGamesReport` mounted). |
| `game.gameplayStart()` | A round starts: countdown, study and rebuild count as play. |
| `game.gameplayStop()` | The score shows, or the player leaves the round. |

On any other domain the SDK's environment is `disabled`. The build then makes no SDK calls and the game plays normally.

Not used: `happytime`, ads (midgame or rewarded), the Data module, the User module and the mute setting. Basic Launch needs only `gameplayStart`, and it shows no ads, so none of these are needed to be accepted. Full Launch needs some of them (see Known gaps).

## Self-test (2026-12-19)

The folder was served with `python3 -m http.server` under a nested path (`/games/memory-chess/`), framed at 800x450 and 1100x620 by a page at the server root. A nested path makes any leftover root path fail with a 404.

- Two rounds played in desktop Chrome (the built-in browser pane): start, study, place, submit, score, next round.
- Requests: 72 to the local server, all 200, and one to `sdk.crazygames.com`. Nothing else left the page.
- Console: no errors. The SDK logged `loading start`, `loading stop`, `gameplay start`, `gameplay stop`, `gameplay start` in that order.
- No visible links, no leaderboard line, no submit button. `localStorage` worked inside the frame.

To repeat it: build, then serve a folder holding `games/memory-chess` (a link to `dist/crazygames/memory-chess`) and a `frame.html` with `<iframe src="games/memory-chess/index.html" width="800" height="450">`, and open it on `localhost` so the SDK runs in its `local` mode and logs each call.

## Submission checklist

Every step is the owner's. None has been done.

1. Awaiting the owner's approval: make a developer account at developer.crazygames.com (email and password; payment and tax details come later).
2. Awaiting the owner's approval: decide the upload. Recommended: this zip, because it reports play to CrazyGames through the SDK, which Full Launch needs, and it does not depend on our server. The other choice is the iframe URL `https://thememorychess.com/portal`, which keeps the leaderboard but sends no SDK events.
3. Awaiting the owner's approval: run `npm run build:crazygames` on the commit to submit, and test the folder in Safari once, since CrazyGames disables games that fail there.
4. Awaiting the owner's approval: create the game, choose Basic Launch, upload `memory-chess-crazygames.zip`, and leave the Progress Save toggle off (the build does not use the Data module).
5. Awaiting the owner's approval: upload the three covers and two preview videos, and paste the title, descriptions, instructions and tags from the submission pack's README.md (prepared 2026-12-18 beside the covers, not yet committed).
6. Awaiting the owner's approval: open the game in CrazyGames' preview or QA tool and check that the console shows the SDK's `gameplay start` on Start and `gameplay stop` on the score.
7. Awaiting the owner's approval: submit. Their QA review takes about 1 to 3 weeks.
8. After it goes live: write the go-live date and check-back date (28 days later) into E3 in docs/experiments.md.

## Known gaps against their requirements

- Mute: the SDK's `muteAudio` setting is not read, so CrazyGames' mute does not silence the game, and the game's own sound button works on its own. Their docs say the SDK setting must win. Needed for Full Launch.
- Saves: rating and history stay in `localStorage` on CrazyGames' domain. Their Data module, which syncs across devices, is not used. Full Launch expects it when a game saves progress.
- Ads and revenue: none. Basic Launch allows no ads, and revenue starts only in Full Launch.
- Language: English only. They require English, and recommend the player's locale from the SDK's system info.
- Leaderboard: removed from the zip, since it needs our server. CrazyGames has its own leaderboard feature; not used.
- Safari, Edge, mobile Chrome and the CrazyGames app are not tested with this build, only desktop Chrome.
- Environment: SDK calls were checked in its `local` mode only. Their `crazygames` mode is seen first in their preview tool (step 6).
- The page still carries the site's structured data (JSON-LD naming thememorychess.com) and the legal line "By playing you accept our Terms and Privacy Policy at thememorychess.com/terms and thememorychess.com/privacy." Neither is a link. CrazyGames exempts privacy and terms references from its cross-promotion rule.
- Hidden links: the page still holds a few links to other site pages (for example `/daily`), hidden by `portal.css` and blocked by PortalProvider's click guard, as on `/portal`.
- Restricted keys: their list of keys a game must not use was not checked.
- Analytics: our GA4 and PostHog see no portal players. Only the CrazyGames dashboard does.
