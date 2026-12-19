# Articles section plan

A new Articles section for thememorychess.com, for visitors who want to read about famous chess and memory people and for the owner who needs weekly original pieces.
It adds an `/articles` list and `/articles/<slug>` pages in design A from the prototype, with a real portrait, a fact file, a typed-text effect, a portrait transition, and view and like counts.
The rule it enforces is that every article is complete, visible text in the server HTML, with every fact traced to a listed source and every photo credited.
PR ids in order are P1 publish the section with three articles, P2 add the transition and the typed text, P3 count views and likes and sort by them.
The weekly articles after launch run beside these PRs and are listed under Close the program.

## How to read this

One box is one unit of work. Every box names the evidence that checks it. A nested box is a sub-step of the box above it. Check a box only when its evidence exists, a file, a log line, a screenshot, a test run, or a SHA. The body is a how-to. The appendices explain and record.

The program runs `pstack/skills/poteto-mode/playbooks/autopilot-full.md` with one change. A dependent PR starts when its parent PR is up, branches from the parent branch, and targets the parent branch. The operator merges every PR. P1, P2 and P3 are all the operator's items, so each stops at merge-ready and waits for her click.

Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

## Program checklist

### Arm the program

- [x] State the protocol and this plan to the operator, then stop. Start execution only on her explicit go. The operator gave the go on 2026-10-02 with "let's implement, go with A, source real photos, text speed fast".
- [ ] On her go, arm a `/goal` with this exact text. "Run docs/plans/articles-section.md in the memory-chess repo. PRs in order are P1, P2, P3, stacked. Tests alone are not sufficient verification, and a PR is verified only when its unit, live and perf boxes are all checked. The operator merges every PR. Done when all three PRs are merge-ready with a clean swarm verdict at their head SHA and the operator has merged them or parked them."
- [ ] Read these from trunk at program start. Re-read them at every tick.
  - [ ] `git show origin/main:pstack/skills/poteto-mode/playbooks/autopilot-full.md` from the claude-skills repo.
  - [ ] `git show origin/main:pstack/skills/swarm/SKILL.md` from the claude-skills repo.
  - [ ] `git show origin/main:.claude/skills/verify-memory-chess/SKILL.md` from the memory-chess repo.
  - [ ] `git show origin/main:pstack/skills/poteto-mode/playbooks/opening-a-pr.md` from the claude-skills repo.
  - [ ] `git show origin/main:pstack/skills/no-comments/SKILL.md` from the claude-skills repo.
- [ ] Arm the 30-minute audit tick. In a local session, a real terminal `/loop`. In a cloud root, a cloud-sleeper wake chain. Never leave the cadence to memory.
- [ ] Use this tick prompt, verbatim. "Re-read the execution playbook from trunk and the armed /goal. Audit the operation against both and fix drift in this tick. Probe every active lane and judge progress by side effects only. Stand down a stuck lane and dispatch its replacement now. Then send the operator a status message, whether or not anything changed, with the queue table of PR, owner, state, and head SHA, the verdicts since the last tick, what merged, open operator gates, and blockers."
- [ ] On the operator's hold or stand-down, send every owner a zero-writes order at once.

### Spawn owners

- [ ] Spawn one owner per PR with the full lifecycle the execution playbook names. Owners are `pstack:poteto-agent` on `opus`, each in its own git worktree. No owner edits the main checkout.
- [ ] Follow this dependency graph. Start dependent work when its parent PR is up, based on the parent branch.
  - [ ] P1 is first. It branches from `main` as `feat/articles-section`.
  - [ ] P2 after P1. It branches from `feat/articles-section` as `feat/articles-motion`.
  - [ ] P3 after P2. It branches from `feat/articles-motion` as `feat/articles-stats`.
- [ ] Hold the file boundaries.
  - [ ] P1 touches only `src/lib/articles/`, `src/components/articles/`, `src/app/[locale]/articles/`, `public/images/articles/`, `src/lib/fonts.ts`, `src/lib/seo/englishOnly.ts`, `src/app/sitemap.ts`, `src/components/ui/SiteNav.tsx`, `src/components/ui/Footer.tsx`, `messages/*.json` under `common.nav.articles`, `src/components/editorial/README.md`, `docs/adsense-resubmission.md`, `.claude/skills/verify-memory-chess/features/`, and their tests.
  - [ ] P2 touches only `src/components/articles/`, `src/app/[locale]/articles/`, `src/app/globals.css`, and their tests.
  - [ ] P3 touches only `schema/`, `docs/migrations/`, `src/app/api/articles/`, `src/lib/articles/`, `src/lib/services/`, `src/lib/analytics/events.ts`, `src/components/articles/`, `src/app/[locale]/articles/`, `.claude/skills/verify-memory-chess/`, and their tests.
- [ ] Hold the review gate. P1, P2 and P3 each change what a visitor sees or does. Each waits for the operator's review in chat with screenshots and a video before merge.
- [ ] Hold the database gate. The root applies the P3 migration to the production Supabase project only on the operator's explicit go, and before P3 merges.

### PR mechanics, for every PR

- [ ] Open the PR ready, never draft, with `gh pr create` and `draft: false`. Put a `Hold` line at the top of the body that says the operator merges.
- [ ] Run `npm run lint` and `npx tsc --noEmit` once before the PR-facing push. Push with hooks on.
- [ ] Run `/simplify` before each commit and `/no-comments` before review.
- [ ] Triage every Bugbot and security-reviewer comment per `../references/bugbot-triage.md`.
- [ ] Rebase onto the current parent branch before babysit and again before the merge-ready report.

### Verdict and merge, for every PR

- [ ] At the merge-ready head SHA, run the swarm per `pstack/skills/swarm/SKILL.md`. One gates lane. The ten live lanes from the PR's **Verify, live** block. The perf lane from its **Verify, perf** block. One audit lane that reads the diff and the receipts and distrusts the PR body.
- [ ] Clean only when every lane is `PASS`. Findings go back to the owner. A new head gets a fresh swarm and a fresh verdict.
- [ ] The owner stops at merge-ready and posts the verdict. The operator merges with her own click, P1 first. After a parent merges, the root retargets the child PR to `main`. If the base moves after the verdict, compare `git patch-id` at the verdict SHA and the new head per `playbooks/shipping.md`, and re-run the swarm when it differs.

### Boot recipe, for every live lane

Each live lane runs in its own git worktree on the operator's Mac at the PR head, on its own port from 4520 to 4529. Drive through the repo's `verify-memory-chess` skill, whose `cdp.mjs` drives Chrome over CDP.

- [ ] `git fetch origin <head-branch> && git checkout <head SHA>`.
- [ ] Run `npm ci`. Start the fake Supabase with `node .claude/skills/verify-memory-chess/helpers/fake-supabase.mjs rows.json <port+100>` and a 96-row fixture. Export `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for it. Never point a lane at the production Supabase project. Run `rm -rf .next && npm run build`, then `.claude/skills/verify-memory-chess/helpers/serve.sh start <port>` and wait for its ready line.
- [ ] Deliver input only through `cdp.mjs` scripts. Block `*google-analytics.com*`, `*googletagmanager.com*`, `*/g/collect*`, `*/ccm/collect*`, `*doubleclick.net*`, `*googlesyndication.com*` and `*adservice.google*` with `Network.setBlockedURLs` before the first navigation, so no test hit reaches the real property. Read-only diagnostics are console messages, `document.getAnimations()`, `curl` of the served HTML, the fake Supabase request log, and `ssr-words.sh`.
- [ ] Stop only the processes the lane started, by PID. Never use `pkill -f` on a port or a command name.
- [ ] Save every screenshot to `/tmp/swarm-<pr-id>/worker-<n>/<slug>.png` and return the paths with the report.

## Publish the Articles section with three articles (P1)

**Depends on.** None.

**Files.**

- [ ] Create `src/lib/articles/schema.ts` for the `Article` type and its parts.
- [ ] Create `src/lib/articles/entries/magnus-carlsen.ts`, `adriaan-de-groot.ts` and `judit-polgar.ts`.
- [ ] Create `src/lib/articles/index.ts` for the registry, `src/lib/articles/copy.ts` for page chrome, and `src/lib/articles/paging.ts` for pagination.
- [ ] Create `src/lib/seo/articleMetadata.ts`.
- [ ] Create `src/app/[locale]/articles/page.tsx` and `src/app/[locale]/articles/[slug]/page.tsx`.
- [ ] Create `src/components/articles/ArticleCard.tsx`, `ArticleList.tsx`, `ArticlePage.tsx`, `ArticlePortrait.tsx` and `FactFile.tsx`.
- [ ] Create `public/images/articles/magnus-carlsen.jpg`, `adriaan-de-groot.jpg` and `judit-polgar.jpg` from the cropped files in the scratchpad.
- [ ] Edit `src/lib/fonts.ts` to add the Literata reading face.
- [ ] Edit `src/lib/seo/englishOnly.ts` to add `/articles` to `ENGLISH_ONLY_ROUTES`.
- [ ] Edit `src/app/sitemap.ts` to list `/articles` and every article.
- [ ] Edit `src/components/ui/SiteNav.tsx` and `src/components/ui/Footer.tsx` to link Articles between Learn and Leaderboard.
- [ ] Edit `messages/*.json` to add `common.nav.articles` in all 24 locales.
- [ ] Edit `src/components/editorial/README.md` to record that Articles carry one credited portrait and Learn stays image-free.
- [ ] Edit `docs/adsense-resubmission.md` to log the three pieces and who wrote them.
- [ ] Create `.claude/skills/verify-memory-chess/features/articles.md`.

**Build.**

- [ ] Run `pstack/skills/how/SKILL.md` over the Learn section first. Read `scratchpad/articles/explore/content-seo.md` for the file pointers.
- [ ] Name the data shape before any component. `Article` holds `slug`, `publishedAt`, `updatedAt`, `title`, `description`, `person` with `name` and `role`, `photo` with `src`, `width`, `height`, `alt`, `author`, `license`, `licenseUrl`, `sourceUrl` and `changes`, `facts`, `drill` with `pieceCount`, `memorizeTime` and `why`, `sections` with a `heading` and plain-string `paragraphs`, and `sources` with `title`, `url` and `note`. Paragraphs carry no inline markup, so P2 can type them.
- [ ] Model the fact file as one typed record and one ordered table. `ArticleFacts` has required `born`, `country`, `knownFor` and `memoryFeat`, and optional `died`, `title`, `peakRating` and `worldChampion`. `FACT_ROWS` in `schema.ts` maps each key to its label in display order. `FactFile.tsx` renders by walking that table and skips an absent key. No component branches on a person.
- [ ] Convert the three fact-checked drafts in `scratchpad/articles/content/<slug>.checked.md` into entries. Keep every sentence as checked. Keep each article's own section headings. Set `publishedAt` and `updatedAt` to the date the PR is opened, and correct them to the merge date in the last commit before merge.
- [ ] Copy the three photos and their credit fields from `scratchpad/articles/photos/out/` and `manifest.json`. Do not fetch any other image.
- [ ] Export `ARTICLES` newest first from `index.ts`, with `getArticle(slug)` and `ARTICLE_SLUGS`. Break a date tie by the order in the registry array.
- [ ] Write `paginate(items, page, perPage)` in `paging.ts` as a pure function with `ARTICLES_PER_PAGE` set to 10. It clamps the page and returns the page items, the page count, and the first and last index.
- [ ] Build the list page from design A in `scratchpad/articles/articles-section-designs.html`. Each card shows the portrait at 4:5, the name and role in grey under it, the date, the title, and the description. The whole card is one link. Use the site tokens `bg-bg-card`, `border-white/10`, `text-text-muted` and the peach scale. Use `next/image` with explicit width and height, eager for the first card and lazy for the rest.
- [ ] Make `ArticleList.tsx` a client component that owns the page number. It reads `?page=` on mount, writes it with `history.replaceState`, and shows the pager only when there are more than 10 articles. The server HTML always holds page 1.
- [ ] Build the article page from design A. A left rail of 280px holds the portrait, the caption, the photo credit and the fact file, and sticks while the viewport is at least 820px tall. The right column holds the date, the `h1`, the description, the byline and the authorship note, the body, the drill link, the sources, and a link to the next article. Below 820px wide it is one column in the order portrait, heading block, fact file, body.
- [ ] Set the body in Literata at 20px with a 1.75 line height and a 66 character measure, and at 18.5px below 560px wide. Load Literata through `next/font/google` with `display: swap` and apply its class only on the article body. Geist stays the face for everything else.
- [ ] Print the photo credit as the author, the licence as a link to the licence text when one exists, and a link to the Commons file page. Wrap it in `<cite>` so the audit does not read it as shared prose.
- [ ] Print the byline and an authorship note the way Learn does. The note carries `data-authorship-note` and reads `Researched and drafted with AI assistance from the sources listed below. Every fact was checked against those sources before publication.`
- [ ] End each article with one drill link to `/game?pieceCount=<n>&memorizeTime=<s>` built from `drill`, with `drill.why` as its sentence. Validate `drill` against `GAME_CONFIG_RULES` in a test.
- [ ] Emit JSON-LD on the article page with an `Article` node whose `publisher` is `https://thememorychess.com/#organization`, an `about` `Person` node, and a `BreadcrumbList`. Emit a `CollectionPage` with an `ItemList` on the list page. Set `alternates.canonical` to the bare URL with no languages on both pages. Set the Open Graph image to the portrait.
- [ ] Add `/articles` to `ENGLISH_ONLY_ROUTES` and list the four URLs in the sitemap with no alternates, in the same commit, because `localeCoverage.test.ts` couples them.
- [ ] Add the Articles link to `NAV_LINKS` between Learn and Leaderboard with `common.nav.articles`. Add the same link to the footer. Use these labels. cs Články, da Artikler, de Artikel, en Articles, es Artículos, fi Artikkelit, fr Articles, hi लेख, hu Cikkek, id Artikel, it Articoli, ja 記事, ko 기사, nl Artikelen, no Artikler, pl Artykuły, pt-BR Artigos, ro Articole, ru Статьи, sv Artiklar, tr Makaleler, vi Bài viết, zh-CN 文章, zh-TW 文章.
- [ ] Log the three pieces in `docs/adsense-resubmission.md` under a new `Published pieces` table with the date, the title, and `AI-drafted, fact-checked, owner-reviewed`. State that they share one week and that none counts as owner-written.

**You see.**

- [ ] `/articles` shows three cards, newest first, and the header shows five links with Articles marked current.
- [ ] `/articles/magnus-carlsen` shows the portrait, the credit, the fact file, and the full article in a serif face, and its drill link starts a round.
- [ ] `npm run audit:adsense` prints 96 URLs and passes.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `src/lib/articles/__tests__/articles.test.ts` asserts for every entry a unique slug, a title of at most 60 characters, a description of 120 to 155 characters, ISO dates, a body of 900 to 1,300 words, no sentence over 28 words, at least three sources with https URLs, a photo file that exists on disk with a credit and a source URL, and a drill inside `GAME_CONFIG_RULES`. Run `npx jest src/lib/articles`.
- [ ] The same suite asserts that no section heading is shared by more than three entries and that no sentence of five or more words repeats across entries.
- [ ] `src/lib/articles/__tests__/paging.test.ts` covers 0, 1, 10, 11 and 13 items, and a page number below 1 and above the last page.
- [ ] `src/components/articles/__tests__/ArticleList.test.tsx` renders 13 fixture articles and asserts 10 cards, then 3 after the page 2 button, with `?page=2` in the address. It asserts no pager for 3 articles.
- [ ] `src/components/articles/__tests__/ArticlePage.test.tsx` asserts one `h1`, the fact rows in `FACT_ROWS` order with absent keys skipped, the credit inside `<cite>`, the note with `data-authorship-note`, and the drill link href.
- [ ] `SiteNav.test.tsx` asserts five links in order. `middleware.test.ts`, `englishOnly.test.ts` and `localeCoverage.test.ts` gain `/articles` cases.
- [ ] Run `npx jest`, `npx tsc --noEmit`, `npm run lint` and `npm run validate:messages`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Open `/articles` at 1440x900. Save `p1-list-desktop.png`. Pass when three cards show newest first, every portrait has `naturalWidth` above 0, and the console has no error.
- [ ] Lane 2. Open `/articles` at 375x812 and at 320x568. Save `p1-list-mobile.png`. Pass when the page has no horizontal scroll at either width and the header shows five links with Articles current.
- [ ] Lane 3. Click the first card at 1440x900. Save `p1-article-desktop.png`. Pass when the `h1` equals the card title, the credit links to commons.wikimedia.org, and the fact file shows at least four rows.
- [ ] Lane 4. Scroll the article 1,200px at 1440x900. Save `p1-rail-sticky.png`. Pass when the portrait is still inside the viewport.
- [ ] Lane 5. Open an article at 375x812. Save `p1-article-mobile.png`. Pass when the order is portrait, heading, fact file, body, the body font size computes to at least 18px, and there is no horizontal scroll.
- [ ] Lane 6. Run `curl -sI` on `/de/articles`, `/de/articles/magnus-carlsen/` and `/articles/`. Save `p1-english-only.png` of `/de` with the header. Pass when each answers one 308 to the bare URL and the German header shows Articles with the EN marker.
- [ ] Lane 7. Read the served HTML of one article. Save `p1-structured-data.png` of the parsed JSON-LD. Pass when it holds an `Article` with `datePublished`, an `about` `Person`, a self canonical, no `hreflang`, and the sitemap lists the four new URLs.
- [ ] Lane 8. Click the drill link at the end of each article. Save `p1-drill.png`. Pass when the memorize screen shows the article's piece count and the address is `/game`.
- [ ] Lane 9. Tab from the top of `/articles` to the first card and press Enter, then use the back link. Save `p1-keyboard.png`. Pass when the focus ring is visible on the card and the list returns.
- [ ] Lane 10. Run `npm run audit:adsense` and `ssr-words.sh` on each article. Save `p1-audit.png` of the summary. Pass when the audit passes with 96 URLs and each article has at least 900 server-rendered words.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Largest Contentful Paint and Cumulative Layout Shift of `/articles/magnus-carlsen` and `/articles` on the throttled mobile profile of `scripts/measure-lcp.mjs`, and the bytes of each portrait.
- [ ] Probe. Run a copy of the script that adds only the Google blocklist, 5 runs each, interleaved, on trunk `/learn/chess-memory-training` and on the two head pages.
- [ ] Baseline. Record the trunk median LCP of `/learn/chess-memory-training` first.
- [ ] Rule. The head fails if either page's median LCP exceeds 2,500 ms or exceeds the trunk Learn median by more than 400 ms, if CLS exceeds 0.1, or if any portrait file exceeds 160 kB.

**Review gate.** The operator reviews before merge.

- [ ] Copy lane 1, 3 and 5 screenshots into `.verify-evidence/articles/p1-review-list.png`, `p1-review-article.png` and `p1-review-mobile.png`.
- [ ] Record a 30 to 60 second video of the change on a lane worktree. Save it as `.verify-evidence/articles/p1-review.mp4`.
- [ ] Post the screenshots and the video in chat with the three article texts linked for her edit. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto current trunk after the verdict, patch-id unchanged.
- [ ] `publishedAt` equals the merge date.
- [ ] The owner stops at merge-ready. The operator merges with her click.
- [ ] After deploy, run `npm run audit:adsense -- --base https://thememorychess.com` and submit the sitemap in Search Console.

## Add the portrait transition and the typed text (P2)

**Depends on.** P1.

**Files.**

- [ ] Create `src/components/articles/ArticleLink.tsx` for the link that starts the transition.
- [ ] Create `src/components/articles/articleArrival.ts` for the one-shot arrival flag.
- [ ] Create `src/components/articles/TypedBody.tsx` for the typed text.
- [ ] Edit `src/components/articles/ArticleCard.tsx`, `ArticlePage.tsx` and `ArticlePortrait.tsx` to carry the shared transition names.
- [ ] Edit `src/app/globals.css` to set the transition timing.

**Build.**

- [ ] Run `pstack/skills/how/SKILL.md` over P1's components first. Read `scratchpad/articles/explore/view-transition-spike.md`. Build its approach B without the `onNavigate` and `onPopState` handlers, so nothing holds or replays Next's `popstate` event.
- [ ] Animate the portrait, the title and the date from the clicked card to their places on the article page with the browser's View Transitions API. Give only the clicked card's three elements a `view-transition-name`, and give the article page the matching names. Use 620 ms and `cubic-bezier(.16,1,.3,1)` for the three groups and a 250 ms cross-fade for the root.
- [ ] Animate the reverse when the visitor presses the `All articles` link on the article page. Leave the browser Back button as a plain navigation with the browser's own scroll restoration.
- [ ] Give up the animation and navigate plainly when the new route has not committed within 400 ms, so a slow network never freezes the old page.
- [ ] Fall back to a plain navigation when the API is missing. Skip the transition under `prefers-reduced-motion: reduce`.
- [ ] Model the arrival as one value, not scattered booleans. `articleArrival.ts` holds a module-level `pendingSlug` that `ArticleLink` sets on click and `TypedBody` reads and clears once in its state initializer. A direct load, a refresh, a crawler and a no-script visit never set it.
- [ ] Type the body only when `TypedBody` consumed the flag for its own slug. Render every paragraph as its full text in the server HTML and in the first client render of a direct load. When typing, split the current paragraph into a shown span and a not-yet-shown span whose opacity is 0, so the layout never moves. Advance at 150 characters per second with `requestAnimationFrame`. Hold a paragraph until its top is inside the viewport. Pause 140 ms after a heading and 280 ms after a paragraph.
- [ ] Show a `Show all text` button while typing. It completes the text at once. Complete at once under `prefers-reduced-motion: reduce` and when the tab is hidden.
- [ ] Keep the not-yet-shown text in the accessibility tree and selectable. Never use `display: none`, `visibility: hidden`, the `hidden` attribute, or an inline `opacity: 0` in the server HTML.
- [ ] Use `ArticleLink` for the next-article link too, so reading on types the next body.

**You see.**

- [ ] A click on a card moves the portrait into the rail while the title lands in the heading, and the body then types in at a fast, readable speed.
- [ ] A direct load of the same article shows the full text at once, and `curl` of its HTML holds every word with no hidden element.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `articleArrival.test.ts` asserts the flag is consumed once, only by the matching slug, and is cleared after a read.
- [ ] `TypedBody.test.tsx` asserts with fake timers that a flagged render starts with no shown characters and reaches the full text, that `Show all text` completes it, that an unflagged render shows the full text with no span split, that reduced motion shows the full text, and that a render under React StrictMode still types.
- [ ] `ArticleLink.test.tsx` asserts a click sets the flag and calls the router once, with and without `document.startViewTransition`.
- [ ] Run `npx jest`, `npx tsc --noEmit` and `npm run lint`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Click a card at 1440x900 and sample `document.getAnimations()` every 50 ms. Save `p2-forward-mid.png` taken 200 ms after the click. Pass when groups for the portrait, the title and the date animate and the mid frame shows the portrait between its two places.
- [ ] Lane 2. Scroll the list 300px, open a card, and press the browser Back button. Then open the card again and press `All articles`. Save `p2-back-mid.png` taken 200 ms after the link press. Pass when Back returns to the list at 300px with no console error, and the link press animates the three groups in reverse.
- [ ] Lane 3. Click a card and read the count of shown body characters after 1 second and after 2 seconds of typing. Save `p2-typing.png`. Pass when the count grows by 120 to 180 characters in that second.
- [ ] Lane 4. Load `/articles/magnus-carlsen` directly. Save `p2-direct-load.png` at 300 ms. Pass when the full body is visible, no `Show all text` button exists, and `curl` of the HTML shows no `opacity:0`, `hidden` or `visibility:hidden` in `main`.
- [ ] Lane 5. Click a card, then press `Show all text`. Save `p2-show-all.png`. Pass when every body character is shown and the button is gone.
- [ ] Lane 6. Emulate `prefers-reduced-motion: reduce` and click a card. Save `p2-reduced-motion.png`. Pass when no view-transition group animates and the full body shows at once.
- [ ] Lane 7. Click the next-article link at the end of an article. Save `p2-next-article.png`. Pass when the next article opens and its body types.
- [ ] Lane 8. Repeat lane 1 at 375x812. Save `p2-mobile-mid.png`. Pass when the groups animate and the page has no horizontal scroll during or after.
- [ ] Lane 9. Delete `document.startViewTransition` before hydration and click a card. Save `p2-no-api.png`. Pass when the article opens, the body types, and the console has no error.
- [ ] Lane 10. Run `npm run audit:adsense`, then open a card with the keyboard. Save `p2-audit-keyboard.png`. Pass when the audit passes with 96 URLs and Enter on a focused card runs the same transition.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Layout shift and long tasks during typing, and First Load JS for the `/[locale]/articles/[slug]` route.
- [ ] Probe. Record a `PerformanceObserver` for `layout-shift` and `longtask` from the click until typing ends, 3 runs, and read the route table of `npm run build` at the P1 head and at the P2 head.
- [ ] Baseline. Record the trunk First Load JS of `/[locale]/learn/[slug]` and the P1 head value of the article route first.
- [ ] Rule. The head fails if the summed layout shift during typing exceeds 0.01, if any long task exceeds 100 ms, or if the article route's First Load JS exceeds the P1 head by more than 6 kB.

**Review gate.** The operator reviews before merge.

- [ ] Copy lane 1, 3 and 8 screenshots into `.verify-evidence/articles/p2-review-transition.png`, `p2-review-typing.png` and `p2-review-mobile.png`.
- [ ] Record a 30 to 60 second video of the change on a lane worktree. It shows a card click, the typing, Show all text, the All articles link, the browser Back button, and a direct load. Save it as `.verify-evidence/articles/p2-review.mp4`.
- [ ] Post the screenshots and the video in chat. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto current trunk after the verdict, patch-id unchanged.
- [ ] The owner stops at merge-ready. The operator merges with her click.

## Count views and likes and sort by them (P3)

**Depends on.** P2.

**Files.**

- [ ] Create `schema/article_stats_schema.sql`, `schema/migrations/0002_article_stats.sql` and `schema/migrations/0002_article_stats_rollback.sql`.
- [ ] Create `docs/migrations/2026-10-article-stats.md`.
- [ ] Create `src/lib/services/articleStatsService.ts`.
- [ ] Create `src/app/api/articles/[slug]/stats/route.ts`.
- [ ] Create `src/lib/articles/sorting.ts` and `src/lib/articles/likedStore.ts`.
- [ ] Create `src/components/articles/LikeButton.tsx`, `ViewBeacon.tsx` and `SortControl.tsx`.
- [ ] Edit `src/components/articles/ArticleCard.tsx`, `ArticleList.tsx` and `ArticlePage.tsx` to show counts.
- [ ] Edit `src/app/[locale]/articles/page.tsx` and `[slug]/page.tsx` to read counts with `revalidate = 300`.
- [ ] Edit `src/lib/analytics/events.ts` to add `article_like`.
- [ ] Edit `.claude/skills/verify-memory-chess/helpers/fake-supabase.mjs` to serve `article_stats` and the RPC.

**Build.**

- [ ] Run `pstack/skills/how/SKILL.md` over the leaderboard service and routes first. Read `scratchpad/articles/explore/data-api.md` for the file pointers. Run the `security-reviewer` agent on the diff before the PR-facing push.
- [ ] Create one table, `article_stats`, with `slug` as the primary key, `views` and `likes` as non-negative `bigint` columns, and `updated_at`. Check that `slug` matches `^[a-z0-9]+(-[a-z0-9]+)*$` and is at most 80 characters. Enable row level security with one policy that lets anyone read. Give `anon` and `authenticated` no insert, update or delete right.
- [ ] Create one function, `record_article_event(p_slug text, p_event text)`, as `security definer` with `search_path` set to empty. `p_event` is `view`, `like` or `unlike`, and any other value raises. It upserts the row, adds one view, or adds or removes one like and never goes below zero, and returns the new counts. Grant execute to `anon`.
- [ ] Store no visitor id on the server. A like is remembered only in the visitor's browser, in `localStorage` under `memory-chess:article-likes:v1`, with every read and write in try and catch.
- [ ] Rehearse the migration and its rollback with PGlite in a Jest suite, the way `scripts/rehearse-leaderboard-migration.mjs` does for 0001. Write the runbook in `docs/migrations/2026-10-article-stats.md`, ending with `NOTIFY pgrst, 'reload schema'`.
- [ ] Add `POST /api/articles/[slug]/stats` with a body of `{ "event": "view" | "like" | "unlike" }`. Parse the body at the boundary into that union. Answer 404 for a slug that is not in `ARTICLE_SLUGS`, 400 for a bad body, and 204 with no write when `isCrawler` matches the user agent. On success answer the new counts.
- [ ] Read counts on the server in both article routes through `articleStatsService.ts`, with `revalidate = 300` like the leaderboard page. When Supabase is unreachable, return no counts and still render the page.
- [ ] Record a view from `ViewBeacon.tsx` once per slug per browser session, guarded by `sessionStorage` under `memory-chess:article-viewed:v1`.
- [ ] Show the view count and the like count on each card and on the article page, with `font-variant-numeric: tabular-nums`. Hide a count that is zero or missing.
- [ ] Make `LikeButton.tsx` a real toggle button with `aria-pressed` and a 44px target. It updates the count at once, sends the event, rolls back and says so in an `aria-live` line if the request fails, and fires the `article_like` analytics event on a like.
- [ ] Add `SortControl.tsx` with Newest, Most viewed and Most liked. Put the order in `sorting.ts` as one table from sort key to comparator, with the registry order as the tie-break. Keep the choice in `?sort=` with `history.replaceState`, reset the page to 1 on a change, and show the control only when there are at least two articles. Move the cards to their new places with a 560 ms transform animation, and skip it under reduced motion.
- [ ] Extend the fake Supabase to keep `article_stats` rows in memory, serve `GET /rest/v1/article_stats`, serve `POST /rest/v1/rpc/record_article_event`, and print one log line per call.

**You see.**

- [ ] Each card shows its views and likes, opening an article adds one view, and the heart adds or removes one like.
- [ ] Most viewed and Most liked reorder the cards, and the address shows `?sort=views` or `?sort=likes`.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `schema/__tests__/articleStats.test.ts` applies the migration in PGlite and asserts that a view adds one, a like adds one, an unlike removes one and stops at zero, a bad event raises, a bad slug raises, a direct `insert` or `update` as `anon` is refused, and the rollback removes the table and the function.
- [ ] `src/app/api/articles/__tests__/stats.test.ts` asserts 404 for an unknown slug, 400 for a bad body, 204 and no RPC call for a Googlebot user agent, and the counts on success.
- [ ] `sorting.test.ts` asserts each order and the tie-break. `likedStore.test.ts` asserts a round trip and a throwing `localStorage`.
- [ ] `LikeButton.test.tsx` asserts the optimistic count, the rollback on a 500, and `aria-pressed`. `ArticleList.test.tsx` gains the sort cases and `?sort=`.
- [ ] `events.test.ts` gains an `article_like` sample.
- [ ] Run `npx jest`, `npx tsc --noEmit` and `npm run lint`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Seed the fake with counts for the three slugs and open `/articles`. Save `p3-list-counts.png`. Pass when each card shows the seeded views and likes.
- [ ] Lane 2. Open an article from the list. Save `p3-view-recorded.png`. Pass when the fake logs exactly one `record_article_event` with `view` for that slug.
- [ ] Lane 3. Reload the same article in the same tab. Save `p3-view-once.png`. Pass when the fake logs no second `view` for that slug.
- [ ] Lane 4. Press the like button. Save `p3-like.png`. Pass when the count rises by one, `aria-pressed` is true, and the fake logs one `like`.
- [ ] Lane 5. Press it again, then reload. Save `p3-unlike.png`. Pass when the count falls by one, the fake logs one `unlike`, and the button stays unpressed after the reload.
- [ ] Lane 6. Choose Most viewed, then Most liked. Save `p3-sort.png`. Pass when the card order matches the seeded counts each time and the address holds `?sort=views` then `?sort=likes`.
- [ ] Lane 7. Send the stats `POST` with a Googlebot user agent and with an unknown slug. Save `p3-rejects.png` of the responses. Pass when the first answers 204 with no fake log line and the second answers 404.
- [ ] Lane 8. Stop the fake Supabase, rebuild, and open `/articles` and one article. Save `p3-supabase-down.png`. Pass when both pages render with no counts and no error text, and a like press shows the failure line.
- [ ] Lane 9. Open an article at 375x812 and press like. Save `p3-mobile-like.png`. Pass when the button is at least 44px tall and the page has no horizontal scroll.
- [ ] Lane 10. Run `npm run audit:adsense`. Save `p3-audit.png`. Pass when the audit passes with 96 URLs.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Largest Contentful Paint of `/articles/magnus-carlsen` and `/articles` on the throttled mobile profile, and First Load JS for both article routes.
- [ ] Probe. Run the blocklisted copy of `scripts/measure-lcp.mjs`, 5 runs each, interleaved, at the P2 head and at the P3 head, and read both route tables.
- [ ] Baseline. Record the trunk median LCP of `/learn/chess-memory-training` and the P2 head values first.
- [ ] Rule. The head fails if either page's median LCP exceeds the P2 head by more than 100 ms, or if either route's First Load JS exceeds the P2 head by more than 5 kB.

**Review gate.** The operator reviews before merge.

- [ ] Copy lane 1, 4 and 6 screenshots into `.verify-evidence/articles/p3-review-counts.png`, `p3-review-like.png` and `p3-review-sort.png`.
- [ ] Record a 30 to 60 second video of the change on a lane worktree. It shows the counts, a like, an unlike, and both sorts. Save it as `.verify-evidence/articles/p3-review.mp4`.
- [ ] Post the screenshots and the video in chat with the migration SQL. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto current trunk after the verdict, patch-id unchanged.
- [ ] The operator says go on the migration. The root applies `0002_article_stats.sql` to the production project and confirms the table, the policy and the function exist.
- [ ] The owner stops at merge-ready. The operator merges with her click.
- [ ] After deploy, open one article on thememorychess.com and confirm its view count rises by one within five minutes.

## Close the program

- [ ] Every box above is checked with its evidence.
- [ ] Reply to the operator with the report the execution playbook names.
- [ ] Hand the operator the weekly queue. Garry Kasparov, Bobby Fischer, Miguel Najdorf, George Koltanowski, José Raúl Capablanca, Mikhail Tal, Alexander Alekhine, Paul Morphy, Dominic O'Brien, and the drafted Timur Gareyev piece that waits on her decision. Photo candidates and licences are in `scratchpad/articles/photos/candidates.json`. Each week is one small PR that adds one entry file and one photo.

## Appendix A. Prototype evidence

Design A was chosen by the operator from the three-design prototype at https://claude.ai/artifact/LWCkjTTLvG9ZyLYwr91oeb. Its source is `scratchpad/articles/articles-section-designs.html`. It proved the layout, the type sizes, the transition timing, and the typing speeds at 1320x860 and 375x812 in one browser.

The transition was proven on branch `proto/articles-view-transition`, commit `dd07db6`, in worktree `.claude/worktrees/agent-af58bf68be708e7c9`, and written up in `scratchpad/articles/explore/view-transition-spike.md` with screenshots in `scratchpad/articles/explore/vt-evidence/`. On a production build in Chrome 154, a hand-driven `document.startViewTransition` around the router push animated the portrait, the title and the date in about 745 ms, kept both routes static, worked under `/de`, and fell back to a plain navigation with reduced motion and with the API missing. React's `unstable_ViewTransition` needed the experimental React build and never animated Back.

Three things stay unproven until real visitors arrive. Whether typed text helps or annoys needs the share of article visitors who press Show all text. Whether Safari and Firefox run the transition was not tested on those browsers, and neither was a phone's swipe-back gesture. Whether view counts stay honest without rate limiting is a watched risk.

## Appendix B. Alternatives rejected

- Thirteen articles at launch lost to three. A batch of short profiles on one day is what the low value content check targets, and one new piece a week shows upkeep.
- Typing the body on every visit lost to typing only after a click from the list. The audit fails any page whose text starts hidden, a past rejection was traced to text at opacity 0, and a search visitor should get the text at once.
- A hand-rolled clone animation lost to the browser's View Transitions API. The prototype animated width and height, which the site's motion rule forbids.
- Animating the browser Back button lost to a plain Back. It works only by stopping Next's `popstate` event and replaying a copy inside the transition, about 70 lines that depend on Next internals. The `All articles` link gives the reverse animation without it.
- React's `unstable_ViewTransition` lost. It moves the whole site to React's experimental build and adds 7 kB of shared JavaScript.
- A server-stored visitor id for likes lost to browser-only memory. The id would be made up by the browser, so it would not stop a script, and it would need a privacy page rewrite.
- Server-side sorting with `?sort=` rendered per request lost to client sorting over the server-rendered list. The list is small and the pages stay cached.
- Hotlinking photos from Wikimedia lost to self-hosted crops. The crop and the bytes are under the site's control.
- Timur Gareyev at launch lost to Judit Polgár. US Chess permanently revoked his membership in December 2023 over misconduct complaints, so a profile of him is the operator's call.

## Appendix C. Risks

- P1 adds a fifth header link. It fits at 375px with 5px to spare and wraps to a second row at 320px. Lane 2 watches it.
- P1 adds a third typeface for the article body. It is loaded only on article pages, and the perf lane watches the cost.
- P1 publishes AI-drafted text about living people. Every claim was checked by a second agent against sources it opened, and the operator reads all three before merge. The authorship note says what AI did.
- P1 uses photos under CC BY, CC BY-SA and public domain terms. Each credit names the author and the licence and links to the source. The de Groot photo is tagged public domain in the EU, and its US status is unverified.
- P2 hides text for a moment after a click. It never does so in server HTML, and lane 4 and the audit lane watch it.
- P3 has no rate limiting, like the rest of the site. A script can inflate views and likes and can create rows for slugs that do not exist. The function limits each call to one step, and the list reads only known slugs.
- P3 changes the production database. The migration is additive, has a rollback file, and runs only on the operator's go.

## Appendix D. Links and reading list

- `scratchpad` here means `/private/tmp/claude-501/-Users-bingcheng-ai-projects-memory-chess/4950363f-d6f7-4aa6-953d-b3118b5224e9/scratchpad`.
- `scratchpad/articles/explore/content-seo.md` for the Learn conventions, the audit rules and the gates.
- `scratchpad/articles/explore/data-api.md` for the Supabase and API conventions and the fake Supabase.
- `scratchpad/articles/content/` for the drafts, the fact-check tables and the checked articles.
- `scratchpad/articles/photos/out/` for the cropped photos and `manifest.json`.
- `docs/adsense-resubmission.md` for the cadence rules and the publishing log.
- `.claude/skills/verify-memory-chess/SKILL.md` for the fixture build.
- Every PR gets `pstack/skills/how/SKILL.md`. P3 also gets the `security-reviewer` agent. No PR here needs `pstack/skills/interrogate/SKILL.md`.
- Each owner keeps a `decisions.tsv` trail per `pstack/skills/show-me-your-work/SKILL.md`, uncommitted, returned with its report.
