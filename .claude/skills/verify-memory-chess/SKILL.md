---
name: verify-memory-chess
description: "Drive the real Memory Chess web app (Next.js 15, thememorychess.com) and capture proof that a feature works. Use whenever a change to this repo needs runtime verification: game rounds on /game, the leaderboard, Learn pages, language switching, the contact form, or the server-rendered HTML a non-JS crawler sees. Reach for it before declaring any user-facing change done; Jest here is DOM-level only and does not drive the real app."
---

# Verify Memory Chess

Memory Chess is a Next.js 15 App Router web app. The user's surface is the browser. This skill launches a production build locally, drives it over raw Chrome DevTools Protocol, and captures evidence. There is no Playwright, Cypress, or Puppeteer in this repo and you must not add dependencies to `package.json`; the helpers here need only Node 22+ (built-in `fetch` and `WebSocket`), `curl`, and a local Google Chrome (default `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, override with `CHROME_BIN`). On a clean machine that is the whole driver setup: nothing to install.

All commands below run from the repo root. `PORT` defaults to 4517 everywhere; never use 3000, which this project reserves for manual runs. The feature recipes live in [`features/README.md`](features/README.md); read that index before driving anything.

## Launch

```bash
npm run build
.claude/skills/verify-memory-chess/helpers/serve.sh start 4517
```

`npm run build` runs the message validator first and fails the build if it fails. `serve.sh start` refuses a port that is already in use, starts `next start` detached in the background, records the server's pid and start time in `.verify/server-<port>.pid` with its log in `.verify/server-<port>.log`, and returns once `http://127.0.0.1:<port>/` answers. A start that never answers kills what it spawned and removes the pid file, so an existing pid file always names a server that answered on its port. Teardown is `serve.sh stop 4517`, which signals only the process group of the pid it recorded, and only after checking that pid is still the server it started.

Verification works without any env vars. `.env.local` is not committed; without it the Supabase-backed leaderboard and games-played counter degrade gracefully (see Evidence) and the contact form's Google Sheets write fails with a 500. Never copy secrets from a checkout's `.env.local` into any committed file.

## Doctor

```bash
.claude/skills/verify-memory-chess/helpers/doctor.sh 4517
```

Read-only. Confirms something listens on the port, that the listener is the server this checkout's `serve.sh` recorded in `.verify/server-<port>.pid` (the recorded pid must be alive and still be the same process instance, checked by start time, so a reused pid never passes), and that `/` answers 200 with "Memory Chess" in the body. A server this checkout's `serve.sh` did not start fails the check even when it was launched from the same directory; another agent may own it, so refuse to drive it. Run doctor first whenever anything looks off, and before reusing a server from an earlier step.

## Drive

Run the cheap layer first: `npx jest` covers the stores, utilities, and SEO structure in seconds (expect every suite green; from a worktree under `.claude/`, which `jest.config.js` ignores, run `npx jest --testPathIgnorePatterns=/node_modules/`). Drive the browser for what Jest cannot see, which is everything below.

```bash
node .claude/skills/verify-memory-chess/helpers/cdp.mjs <drive-script.mjs> \
  --evidence .verify-evidence/<run-name> [--base http://127.0.0.1:4517]
```

`cdp.mjs` launches its own headless, muted Chrome with a throwaway profile, connects over CDP, runs your drive script, prints `PASS`/`FAIL` plus the script's return value, and always kills the Chrome it launched. A drive script default-exports `async (page, { baseUrl, evidenceDir }) => result` with this `page` API: `goto(url)`, `eval(expr)`, `waitFor(expr, timeoutMs)`, `click(selector, text?)` (with `text`, prefers an exact trimmed match over a substring match; `clickText` is the same call), `screenshot(name)`, `sleep(ms)`, `send(method, params)`, `on(listener)`.

`send` and `on` are the raw protocol. `send` issues any CDP command and resolves with its result; `on(listener)` registers `(method, params) => void` for every CDP event the page emits. Use them for facts the DOM cannot show, such as an outgoing request body: `await page.send("Network.enable")`, then `page.on((method, params) => { if (method === "Network.requestWillBeSent") ... })` captures `params.request.postData` for a form the user submits. `send` also reaches domains the wrapped API does not cover, such as `Emulation.setDeviceMetricsOverride` for viewport emulation when checking a layout at phone widths. Prefer the DOM API above for everything the user can see.

A complete worked example, a full game round, ships as [`helpers/drive-game-round.mjs`](helpers/drive-game-round.mjs):

```bash
node .claude/skills/verify-memory-chess/helpers/cdp.mjs \
  .claude/skills/verify-memory-chess/helpers/drive-game-round.mjs \
  --evidence .verify-evidence/game-round --base http://127.0.0.1:4517
```

Stable handles in this app, in order of preference:

- `aria-label` attributes: board squares ("e4, empty", or "e4, white king" when occupied), palette pieces ("white king, 1 left" inside `.lab-palette`, so match the start, `[aria-label^="white king, "]`), the eraser ("Clear board"), the language switcher.
- `data-coordinate="e4"` on every board square, a `button`; the grid carries `data-round-phase` (`study`, `rebuild`, `scored`), and the board slot `[data-round-board]`.
- Visible English button text ("Start round", "Hide board", "Submit", "Try again"). English is the bare-URL locale, so drive English routes unless the feature under test is localization itself.
- There are no `data-testid` hooks in the app; do not invent selectors from Tailwind classes, they churn.

## Evidence

Evidence goes in `.verify-evidence/<run-name>/` at the repo root. It is gitignored along with `.verify/`; never delete it during cleanup. A proof captures the action and the resulting state, not just a final screen: screenshot each phase you pass through, and pair what the screen shows with a second, independent read of the same fact. For a game round that second read is the persisted store in `localStorage["memory-chess-storage"]` (`state.gameState`), whose skill rating and configuration the submit updates. Exercise the real user path through clicks; never call store actions or internal setters from `eval`.

### What a non-JS crawler sees

This app was rejected by Google AdSense because `/game` server-rendered 8 words and `/leaderboard` 17 while both looked fine in a browser. Any change touching pages, layouts, or client/server component boundaries must therefore also assert the server-rendered floor, not just the rendered browser state:

```bash
.claude/skills/verify-memory-chess/helpers/ssr-words.sh http://127.0.0.1:4517/game 150
```

`ssr-words.sh` curls the route exactly as a non-JS crawler would, strips `<script>`, `<style>`, and all tags, prints `words=<count>` plus the surviving text, and exits 1 if the count is under the floor. Save its output into the evidence directory (`... | tee .verify-evidence/<run>/game.ssr.txt`). Use it for a quick look at one route.

### The AdSense gate

The site was rejected three times for "Low value content". The audit catches on-page problems only; read `docs/adsense-resubmission.md` before any resubmission. Any change that adds, removes, or reshapes a page, a sitemap entry, a layout, or translated copy must pass the whole-site audit before it is done:

```bash
npm run audit:adsense -- --base http://127.0.0.1:4517 --out .verify-evidence/<run>/adsense
```

It reads `/sitemap.xml`, fetches every listed URL as a non-JS reviewer would, and applies one rule per Google policy item:

- HTTP 200.
- Listed pages are indexable and self-canonical.
- At least 300 main-content words, with nav and footer excluded. `WORD_FLOOR_EXCEPTIONS` names each short page and why.
- No hidden text at any viewport. Hidden means an inline `opacity: 0`, `display: none` or `visibility: hidden`, a `hidden` attribute, a bare `hidden` class with no breakpoint display class that shows it again (`sm:block`, `md:flex`, `lg:inline-flex`), a bare `invisible` class with no breakpoint `visible` class (`md:visible`), or a breakpoint `hidden` or `invisible` class such as `md:hidden` or `sm:invisible`. `aria-hidden` is not hidden, and an element with no words counts nothing.
- No loading or placeholder text.
- One `h1`, a title, and a description.
- Links to privacy, about, terms, and contact.
- At most one ad unit.
- Titles and descriptions unique within a language.
- No two pages of a language sharing more than half their 5-word shingles.
- No sentence of 5 or more words on more than three pages of a language. Citations (`cite`), link text (`a`), and elements marked `data-authorship-note`, such as the guides' AI-assistance note, are excepted. The `<address>` byline is not excepted and counts as prose.
- No section-heading template. A page with at least 4 `h2` headings fails when half or more of them each head more than three pages of its language.
- hreflang pointing only at listed URLs, from both the HTML `<link rel="alternate">` tags and the `Link` response header. The two must name the same hreflang codes and the same URL for each; a side with no alternates, such as a missing Link header or one carrying only font preloads, counts as naming none, so a page with alternates on one side only fails and a page with neither passes. URLs compare by origin, path without a trailing slash, and query, with the production origin mapped to `--base`, so `https://thememorychess.com` and `<base>/` are equal.
- No broken internal links, on a listed page or on an unlisted page the crawl reaches.
- No unlisted indexable page. The crawl starts from the links on the listed pages and follows the links of every unlisted page it fetches, until no new URL is left. Every page it reaches that answers 200 without `noindex` must be in the sitemap. A translated article is linked only from `/de/articles`, which is `noindex`, and the crawl still reaches it.
- `ads.txt` naming the publisher.
- One 308 to a URL that answers 200. Each tested URL, requested without following redirects, must answer 308, its `Location` (production origin mapped to `--base`) must be the expected URL, and that URL must answer 200 with no further redirect. Two sets are tested. `trailing-slash-redirect` covers every listed URL other than `/` with a slash appended, expecting the listed URL. `locale-prefix-redirect` takes every listed URL whose sitemap entry has no hreflang alternates and whose served canonical is the URL itself, and probes it under each locale prefix, one (page, locale) pair at a time, because an article can be translated in one locale and not in the next. A pair served in translation is skipped here and checked by the translated mode below: a 200 whose page is `noindex`, as `/de/leaderboard` and `/de/articles/<slug>` are. A self canonical does not make a page a translation. Every other pair must redirect, with and without a trailing slash, to the bare English URL, so `/de/about` and `/de/about/` must each go straight to `/about`; any other answer, such as an indexable 200 or a 404, is reported as a redirect failure that names the URL. A translated article that loses its `noindex` fails this way. Locales come from the sitemap alternates, whatever order the `<xhtml:link>` attributes come in. The check also fails when the sitemap yields no locales, or when every pair is served in translation, so it cannot pass having checked nothing. The summary line prints how many pairs were checked and how many were skipped. This goes through the real server, so `next.config.ts` redirects, rewrites and `skipTrailingSlashRedirect` are covered, which the middleware unit tests are not. A failure prints the redirect chain it saw, up to 5 hops.

The translated mode is on by default. It checks every page served in translation, which is every `noindex` pair above, against the English page it translates. With all 24 locales that is 115 pages: the leaderboard, the article list and three articles in each of 23 locales. Each page must pass these rules:

- `noindex` in the robots meta.
- A canonical to itself, not to the English page.
- No `hreflang` alternate, in the HTML `<link rel="alternate">` tags or in the `Link` header. The `hrefLang="en"` on the translation note's link is not an alternate.
- One `h1`.
- No hidden words, by the definition above.
- As many `h2`, `p`, `li` and article cards (`data-article-card`) in main content as the English page, on a page whose English page declares a schema.org `Article` or `CollectionPage`. This is the dropped-content check. A missing section, paragraph, list item or card fails, and so does an extra one. It counts blocks and not words, because a word count depends on the language: the Finnish article list has 296 words where the English one has 385, and that is not thin content. A sentence dropped inside a paragraph changes no count and passes. The count leaves out what a translator does not decide on: the translation note, and every element carrying `data-article-counts`, which holds the view and like counts and is printed only once the article has one. Each locale's copy of a page is its own cache entry, renewed every 300 seconds, so two copies can differ in the counts with nothing wrong. The leaderboard is not compared at all. It prints the rows it has, or another text when it has none, and its copies are renewed one by one too.
- A translation note that links to the English page, when the English page declares a schema.org `Article` or `CollectionPage` in its JSON-LD. The note is the element carrying `data-translation-note`. An article and the article list declare one of those types. The leaderboard declares neither, because it is translated interface and not a translated article, so it owes no note. A translated trust page (`/about`, `/privacy`, `/terms`) owes the note too, with no schema type, and a translated privacy policy or terms must also mark its note `data-english-governs`, the note that says the English version governs.

The mode counts words as `Intl.Segmenter` word segments in `ja`, `zh-CN` and `zh-TW`, which are written without spaces, and as space-separated words in every other locale. The sitemap pages keep their own counter, which adds half the CJK characters to the space-separated words. The output says which counter read which locales and how many pages owe a note, names the blocks it compared, and lists each translated page under 300 words without failing it. `--translated off` skips the mode, and the summary line then says the translated pages were not checked. The mode does not read the language of the text, so English body text under `lang="de"` passes it when the page is `noindex`. `node scripts/articles-i18n.mjs verify` checks the translation files themselves.

The summary line reads `96 sitemap URLs, 96 indexable, 24 locales, 0 broken internal links, 115 translated pages checked`. The audit prints a table per rule and every failing page, sitemap page or translated page alike, writes `audit.json` under `--out` with the translated pages and their findings under `translated`, and exits 1 on any failure. It exits 2 when `/sitemap.xml` does not answer 200 or lists no URLs, since there is nothing to audit, and when `--translated` is given a value other than `on` or `off`.

When a rule fails, fix the page. Change a rule only when the rule is wrong about what Google asks for, in its own commit that says why. Learn and the changelog are English-only with one URL each. About, privacy and terms are English-only too until a locale is in `TRANSLATED_PAGE_LOCALES` (`src/lib/pages/translatedLocales.ts`), which serves that locale's reviewed translation of all three under its prefix, noindex. The route lists in `src/lib/seo/englishOnly.ts` drive the redirects, the sitemap, and the footer links, so a new editorial route goes there rather than into the message catalogues.

A local build proves the leaderboard only against fixture rows. After a deploy, confirm production serves real rankings to a non-JS reader:

```bash
curl -s https://thememorychess.com/leaderboard | grep -o '<tr' | wc -l
```

Expect well over 40 rows across the four boards. A count near zero means the page was built or revalidated while Supabase failed, and a crawler is reading the unavailable state.

### Without Supabase credentials

`/api/leaderboard` returns `{ data: [], error }` and `/api/game-stats` errors; the UI shows the "Leaderboard Temporarily Unavailable" state and hides the games-played counter. That is the expected passing state for an unconfigured run, and the graceful-degradation path is itself worth asserting. With credentials present in `.env.local`, expect real rows and assert content instead.

## Production health

Browser evidence covers one round on one machine. After a merge, also show that the live site's core features work (`docs/critical-features.md`):

```bash
GITHUB_TOKEN=$(gh auth token) node scripts/health-status.mjs --sha <merge sha>
```

Report its output. It waits for the `production-health` commit status that the gateway's scheduled check posts every 10 minutes. A change is not done while this fails.

## Cleanup

```bash
.claude/skills/verify-memory-chess/helpers/serve.sh stop 4517
rm -rf .verify
```

`cdp.mjs` already tears down its own Chrome and profile on both pass and fail. Kill only what you started: `serve.sh stop` signals only the recorded pid's process group, never by name, and when the recorded pid is dead or was reused by another process it reports the record as stale and clears it without signalling anything. `.verify-evidence/` survives cleanup; after cleanup, confirm your evidence files still exist there. Run cleanup after failed attempts too, so broken runs do not strand a port.

## Helpers

All in [`helpers/`](helpers/), invocations shown above. The four run directly; `drive-game-round.mjs` is a module `cdp.mjs` imports, so it carries no shebang and is not executable: `serve.sh` (launch and teardown), `doctor.sh` (health check), `cdp.mjs` (browser driver), `drive-game-round.mjs` (worked drive script), `ssr-words.sh` (non-JS crawler word floor).

## Maintenance

Keep [`features/`](features/) honest as the app changes; `/maintain-verification-skill` is the loop for that.
