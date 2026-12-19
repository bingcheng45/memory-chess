# Growth phase 1 plan

Phase 1 of the Memory Chess growth plan, for visitors who land on the site and for the owner who reads the numbers.
It makes the round funnel measurable, makes the home page tell Google what the Memory Chess brand is, and lets a visitor start a round in one tap.
The rule it enforces is that every change ships with the event that measures it.
PR ids in order are P1 delete the dead tracker, P2 track the round funnel, P3 make the home page say what Memory Chess is, P4 start a round in one tap.
The owner's launch posts run beside these PRs and are listed under Close the program.

## How to read this

One box is one unit of work. Every box names the evidence that checks it. A nested box is a sub-step of the box above it. Check a box only when its evidence exists, a file, a log line, a screenshot, a test run, or a SHA. The body is a how-to. The appendices explain and record.

The program runs `pstack/skills/poteto-mode/playbooks/autopilot-full.md`. The operator merges every PR. P1, P2, P3 and P4 are all the operator's items, so each stops at merge-ready and waits for her click.

Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

## Program checklist

### Arm the program

- [ ] State the protocol and this plan to the operator, then stop. Start execution only on her explicit go.
- [ ] On her go, arm a `/goal` with this exact text. "Run docs/plans/growth-phase-1.md in the memory-chess repo. PRs in order are P1, P2, P3, P4. Tests alone are not sufficient verification, and a PR is verified only when its unit, live and perf boxes are all checked. The operator merges every PR. Done when all four PRs are merge-ready with a clean swarm verdict at their head SHA and the operator has merged them or parked them."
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

- [ ] Spawn one owner per PR with the full lifecycle the execution playbook names. Owners are `poteto-agent` on `opus`.
- [ ] Follow this dependency graph. Start dependent work only after its parent merges.
  - [ ] P1 and P3 are independent and first. Both branch from `main`.
  - [ ] P2 after P1.
  - [ ] P4 after P2 and P3.
- [ ] Hold the file boundaries.
  - [ ] P1 touches only `src/lib/utils/analyticsTracker.ts`, its callers, and their tests.
  - [ ] P2 touches only `src/lib/analytics/`, `src/hooks/useSoundEffects.ts`, `src/app/[locale]/game/page.tsx`, `src/components/game/GameResult.tsx`, their tests, and `docs/adsense-resubmission.md`.
  - [ ] P3 touches only `messages/en.json` under `home.meta`, `messages/*.json` under `home.hero.title`, `src/lib/seo/brand.ts`, the JSON-LD in the home page and the two Learn components, the icon links in `layout.tsx`, two new PNGs in `public/`, and their tests.
  - [ ] P4 touches only `src/app/[locale]/page.tsx`, `src/app/[locale]/game/page.tsx`, `messages/*.json` under `home.cta`, and their tests.
- [ ] Hold the review gate. P3 changes how the site appears in search, and P4 changes what a visitor does. They wait for the operator's review in chat with screenshots and a video before merge.

### PR mechanics, for every PR

- [ ] Open the PR ready, never draft, with `gh pr create` and `draft: false`.
- [ ] Run `npm run lint` and `npx tsc --noEmit` once before the PR-facing push. Push with hooks on.
- [ ] Run `/simplify` before each commit and `/no-comments` before review.
- [ ] Triage every Bugbot and security-reviewer comment per `../references/bugbot-triage.md`.
- [ ] Rebase onto current trunk before babysit and again before the merge-ready report.

### Verdict and merge, for every PR

- [ ] At the merge-ready head SHA, run the swarm per `pstack/skills/swarm/SKILL.md`. One gates lane. The ten live lanes from the PR's **Verify, live** block. The perf lane from its **Verify, perf** block. One audit lane that reads the diff and the receipts and distrusts the PR body.
- [ ] Clean only when every lane is `PASS`. Findings go back to the owner. A new head gets a fresh swarm and a fresh verdict.
- [ ] The owner stops at merge-ready and posts the verdict. The operator merges with her own click. If trunk moves after the verdict, compare `git patch-id` at the verdict SHA and the new head per `playbooks/shipping.md`, and re-run the swarm when it differs.

### Boot recipe, for every live lane

Each live lane runs in its own git worktree on the operator's Mac at the PR head, on its own port from 4520 to 4529. Drive through the repo's `verify-memory-chess` skill, whose `cdp.mjs` drives Chrome over CDP.

- [ ] `git fetch origin <head-branch> && git checkout <head SHA>`.
- [ ] Run `npm ci`. Start the fake Supabase with `node .claude/skills/verify-memory-chess/helpers/fake-supabase.mjs rows.json <port+100>` and a 96-row fixture. Export `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for it. For P2 lanes also export `VERCEL_ENV=production` so Google Analytics loads. Run `rm -rf .next && npm run build`, then `.claude/skills/verify-memory-chess/helpers/serve.sh start <port>` and wait for its ready line.
- [ ] Deliver input only through `cdp.mjs` scripts. Block `*google-analytics.com*`, `*googletagmanager.com*`, `*/g/collect*`, `*/ccm/collect*`, `*doubleclick.net*`, `*googlesyndication.com*` and `*adservice.google*` with `Network.setBlockedURLs` before the first navigation, so no test hit reaches the real property. gtag.js also sends hits to `www.google.com/g/collect`. Read-only diagnostics are `window.dataLayer`, console messages, `curl` of the served HTML, and `ssr-words.sh`.
- [ ] Save every screenshot to `/tmp/swarm-<pr-id>/worker-<n>/<slug>.png` and return the paths with the report.

## Delete the dead analytics tracker (P1)

**Depends on.** None.

**Files.**

- [ ] Delete `src/lib/utils/analyticsTracker.ts`.
- [ ] Edit `src/app/[locale]/game/page.tsx` to remove every `analytics.*` call and import.
- [ ] Edit `src/hooks/useSoundEffects.ts` to remove `trackFeatureUsage('sound_settings_at_result', ...)`.
- [ ] Edit `src/components/learn/LearnArticleTracking.tsx`, and delete it if nothing remains.
- [ ] Edit `src/components/ui/VideoSection.tsx` to remove its `analytics.trackFeatureUsage` calls and keep its `window.gtag` video events.
- [ ] Edit `src/app/[locale]/game/__tests__/page.test.tsx` and `page.newGame.test.tsx` to drop the `@/lib/utils/analyticsTracker` mock.

**Build.**

- [ ] Remove the in-memory tracker and every caller. Its `flush()` only logs in development, so no event it records ever leaves the browser. Keep the `sound_settings` gtag call untouched.

**You see.**

- [ ] `rg -n "analyticsTracker|trackGameStart|trackFeatureUsage" src` prints nothing, and a round on /game plays from config to result with no console error.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] The game page suites pass without the tracker mock. Run `npx jest src/app`.
- [ ] The full suite passes. Run `npx jest`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Play an easy preset round from the config screen at 1440x900. Save `p1-easy-round.png`. Pass when the result screen shows and the console has no error.
- [ ] Lane 2. Open `/game?pieceCount=4&memorizeTime=10`. Save `p1-url-start.png`. Pass when the memorize screen shows 4 pieces and the console has no error.
- [ ] Lane 3. Finish a round and press Try Again. Save `p1-try-again.png`. Pass when a new memorize screen shows the same piece count.
- [ ] Lane 4. Finish a round and press New Game. Save `p1-new-game.png`. Pass when the config screen shows and the console has no error.
- [ ] Lane 5. Finish a medium round and submit a score to the fixture leaderboard. Save `p1-submit.png`. Pass when the success message shows and the fixture server logs one POST.
- [ ] Lane 6. Open `/learn/how-to-stop-blundering-in-chess` and click a drill link. Save `p1-learn-drill.png`. Pass when the drill round starts and the console has no error.
- [ ] Lane 7. Press the header title during a round. Save `p1-back-home.png`. Pass when the home page shows and the console has no error.
- [ ] Lane 8. Turn sound off in the header, finish a round. Save `p1-sound-off.png`. Pass when the result screen shows and no sound plays.
- [ ] Lane 9. Play a round at 375x812. Save `p1-mobile-round.png`. Pass when the result screen fits the viewport with no horizontal scroll.
- [ ] Lane 10. Play the home page video on a production-mode build. Save `p1-video.png`. Pass when `window.dataLayer` holds a `video_start` event and the console has no error.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. First Load JS for the `/[locale]/game` route in the `next build` route table.
- [ ] Probe. Run `npm run build` at trunk and at the head, interleaved twice, and read the route table.
- [ ] Baseline. Record the trunk First Load JS for `/[locale]/game` first.
- [ ] Rule. The head fails if its First Load JS exceeds trunk by any amount. Deleting code must not grow the bundle.

**Review gate.** None. P1 is not review-gated.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto current trunk after the verdict, patch-id unchanged.
- [ ] The owner stops at merge-ready. The operator merges with her click.

## Track the round funnel (P2)

**Depends on.** P1.

**Files.**

- [ ] Create `src/lib/analytics/events.ts`.
- [ ] Create `src/lib/analytics/__tests__/events.test.ts`.
- [ ] Edit `src/app/[locale]/game/page.tsx`.
- [ ] Edit `src/hooks/useSoundEffects.ts`.
- [ ] Edit `src/components/game/GameResult.tsx`.
- [ ] Edit `src/components/game/__tests__/GameResult.test.tsx`.
- [ ] Edit `docs/adsense-resubmission.md`.

**Build.**

- [ ] Add one typed `trackEvent` in `src/lib/analytics/events.ts`. Its argument is a union of `round_start`, `round_complete` and `score_submit`, each with its own required params. It calls `window.gtag` only when gtag exists.
- [ ] Fire `round_start` with `piece_count` and `memorize_time` once per entry into the memorize phase, from one effect keyed on the phase in `game/page.tsx`. It covers the config start, the URL start, Try Again and New Game.
- [ ] Fire `round_complete` with `piece_count`, `memorize_time`, `correct_pieces` and `accuracy` once per entry into the result phase, beside the existing `sound_settings` call in `useSoundEffects.ts`, which already detects that transition once.
- [ ] Keep `sound_settings` firing unchanged for four weeks, so the weekly rounds series stays continuous. Write the switch date and the retirement date in `docs/adsense-resubmission.md`.
- [ ] Fire `score_submit` with `difficulty` and `piece_count` right after `response.ok` in `submitToLeaderboard` in `GameResult.tsx`.
- [ ] The operator registers `piece_count`, `memorize_time` and `accuracy` as event-scoped custom dimensions in GA4 Admin, and marks `round_complete` as a key event. The service account is a Viewer and cannot do this.

**You see.**

- [ ] On a production-mode build, one round pushes exactly one `round_start` and one `round_complete` onto `window.dataLayer`, plus the existing `sound_settings`.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `events.test.ts` gains cases for a call with gtag present, a call with gtag absent, and each event's params. Run `npx jest src/lib/analytics`.
- [ ] `GameResult.test.tsx` gains a case that `score_submit` fires on a 200 and not on a 500. Run `npx jest src/components/game`.
- [ ] Run `npx jest` and `npx tsc --noEmit`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Start a round from the config screen. Save `p2-config-start.png`. Pass when `dataLayer` holds exactly one `round_start` with the chosen piece count.
- [ ] Lane 2. Open `/game?pieceCount=6&memorizeTime=10`. Save `p2-url-start.png`. Pass when `dataLayer` holds one `round_start` with `piece_count` 6 and `memorize_time` 10.
- [ ] Lane 3. Finish a round and press Try Again. Save `p2-try-again.png`. Pass when `dataLayer` holds two `round_start` events in total.
- [ ] Lane 4. Finish a round and press New Game, then start. Save `p2-new-game.png`. Pass when `dataLayer` holds two `round_start` events in total.
- [ ] Lane 5. Finish one round. Save `p2-complete.png`. Pass when `dataLayer` holds exactly one `round_complete` whose `correct_pieces` matches the result screen.
- [ ] Lane 6. Finish one round. Save `p2-dual-fire.png`. Pass when `dataLayer` holds exactly one `sound_settings` next to the one `round_complete`.
- [ ] Lane 7. Submit a score to the fixture leaderboard. Save `p2-submit-ok.png`. Pass when `dataLayer` holds one `score_submit` with the round's difficulty.
- [ ] Lane 8. Stop the fake Supabase, then submit a score. Save `p2-submit-fail.png`. Pass when the error message shows and `dataLayer` holds no `score_submit`.
- [ ] Lane 9. Wait on the result screen for 30 seconds while resizing the window twice. Save `p2-no-refire.png`. Pass when `dataLayer` still holds exactly one `round_complete`.
- [ ] Lane 10. Rebuild without `VERCEL_ENV` and play a round. Save `p2-local-silent.png`. Pass when the page loads no gtag script and `window.dataLayer` is undefined.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. First Load JS for the `/[locale]/game` route in the `next build` route table.
- [ ] Probe. Run `npm run build` at trunk and at the head, interleaved twice, and read the route table.
- [ ] Baseline. Record the trunk First Load JS for `/[locale]/game` first.
- [ ] Rule. The head fails if its First Load JS exceeds trunk by more than 1.0 kB.

**Review gate.** None. P2 is not review-gated.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto current trunk after the verdict, patch-id unchanged.
- [ ] The owner stops at merge-ready. The operator merges with her click.
- [ ] After deploy, confirm in GA4 Realtime that `round_start` and `round_complete` arrive from thememorychess.com within one hour.

## Make the home page say what Memory Chess is (P3)

**Depends on.** None.

**Files.**

- [ ] Edit `messages/en.json` under `home.meta`.
- [ ] Edit `messages/*.json` under `home.hero.title` to prefix the brand in all 24 locales.
- [ ] Create `src/lib/seo/brand.ts` for the shared brand nodes.
- [ ] Edit `src/app/[locale]/page.tsx`, `src/components/learn/LearnArticleRich.tsx` and `src/components/learn/LearnHubPageContent.tsx` to use them.
- [ ] Edit `src/app/[locale]/layout.tsx` to fix the icon links.
- [ ] Create `public/logo-512.png` and `public/apple-touch-icon.png`.
- [ ] Create `src/app/__tests__/homeStructuredData.test.tsx`.

**Build.**

- [ ] Record the live English title first, `Memory Chess: Free Chess Memory and Visualization Game`, in the PR body as the baseline.
- [ ] Set the English `home.meta.title` to `Chess Memory Trainer: Free Online Game | Memory Chess`, 52 characters, so the brand survives truncation.
- [ ] Keep social cards brand-first, because they show no site-name line. Set the English `home.meta.socialTitle` and `home.meta.twitterTitle` to `Memory Chess: Free Chess Memory Trainer`.
- [ ] Set the English `home.meta.description`, `home.meta.socialDescription` and `home.meta.twitterDescription` to `Memory Chess is a free chess memory trainer. See a chess position for a few seconds, rebuild it from memory, and get an instant score. No sign-up.`
- [ ] Leave the other 23 locales' `home.meta` values unchanged.
- [ ] Prefix every locale's `home.hero.title` with `Memory Chess: `, so the h1 carries the brand. The brand name is not translated.
- [ ] Move the Organization and WebSite nodes into `src/lib/seo/brand.ts`, reusing the ids `https://thememorychess.com/#organization` and `https://thememorychess.com/#website` that the Learn pages already publish. The Organization carries `name` `Memory Chess`, `alternateName` `["MemoryChess", "The Memory Chess"]`, `logo` `https://thememorychess.com/logo-512.png`, and `sameAs` holding only profiles the operator confirms exist, starting with `https://x.com/TheMemoryChess`. The WebSite carries `publisher` pointing at `#organization`. The home page and both Learn components emit these same nodes.
- [ ] Create a 512x512 square logo from the knight-and-brain mark in `public/social-preview.png`, save it as `public/logo-512.png`, and save a 180x180 copy as `public/apple-touch-icon.png`. Remove the `favicon-16x16.png` link from `layout.tsx`, since `favicon.ico` already serves.

**You see.**

- [ ] `curl -s <base>/ | grep -o '<title>[^<]*'` prints the new title, the h1 starts with `Memory Chess`, and `/logo-512.png` and `/apple-touch-icon.png` answer 200.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `homeStructuredData.test.tsx` renders the home page, selects the brand JSON-LD script by its `#organization` id rather than the FAQ script, and asserts the ids, the `publisher` link, `alternateName` and `sameAs`. Run `npx jest src/app`.
- [ ] The Learn component tests assert the same Organization node. Run `npx jest src/components/learn`.
- [ ] Run `npm run validate` and `npx jest`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Curl `/` with JS off. Save `p3-title.png` as a screenshot of the terminal output. Pass when `<title>` equals the new English title.
- [ ] Lane 2. Read the meta description, `og:title` and `twitter:title` on `/`. Save `p3-meta.png`. Pass when each equals its new English value.
- [ ] Lane 3. Read the h1 on `/`, `/de` and `/ja`. Save `p3-h1.png`. Pass when each starts with `Memory Chess: ` and keeps its own translated heading after it.
- [ ] Lane 4. Extract every JSON-LD block from `/`. Save `p3-jsonld.png`. Pass when the brand graph holds one Organization and one WebSite with the shared ids, and the FAQ block is unchanged.
- [ ] Lane 5. Extract the Organization node from `/learn` and from one guide. Save `p3-learn-org.png`. Pass when it is byte-identical to the node on `/`.
- [ ] Lane 6. Paste the served `/` HTML into Google's Rich Results Test in code mode. Save `p3-rich-results.png`. Pass when it reports no errors for the detected items.
- [ ] Lane 7. Request `/logo-512.png` and `/apple-touch-icon.png`. Save `p3-icons.png`. Pass when both answer 200 as PNG at 512x512 and 180x180.
- [ ] Lane 8. Load `/` at 375x812. Save `p3-mobile.png`. Pass when the heading wraps cleanly, there is no horizontal scroll, and the Play button is in the first screen.
- [ ] Lane 9. Run `npm run audit:adsense -- --base <base>`. Save `p3-audit.png` of its summary table. Pass when it prints PASS.
- [ ] Lane 10. Run `ssr-words.sh <base>/ 300`. Save `p3-words.png`. Pass when it exits 0 and the page has one `h1`.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Bytes of the served HTML for `/`, since this PR adds structured data and nothing that loads.
- [ ] Probe. Run `curl -s <base>/ | wc -c` against trunk and head builds, three times each, interleaved.
- [ ] Baseline. Record the trunk byte count first.
- [ ] Rule. The head fails if the HTML grows by more than 3 kB.

**Review gate.** The operator reviews before merge.

- [ ] Copy lane 3, lane 6 and lane 8 screenshots into `.verify-evidence/phase1/p3-review-h1.png`, `p3-review-rich-results.png` and `p3-review-mobile.png`.
- [ ] Record a 30 to 60 second video of the home page at phone and desktop width, with the new title in the browser tab and the new logo. Save it as `.verify-evidence/phase1/p3-review.mp4`.
- [ ] Post the screenshots, the video, the new logo and the exact new title, description and h1 in chat. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto current trunk after the verdict, patch-id unchanged.
- [ ] The owner stops at merge-ready. The operator merges with her click.
- [ ] After deploy, the operator requests indexing of `/` in Search Console and submits the sitemap in Bing Webmaster Tools.
- [ ] 28 days after deploy, compare the 28 days before and after for the descriptive group (`chess memory`, `chess memory trainer`, `chess memory game`, `chess board memorization game`) and the brand group (`memory chess`, `memory chess game`, `memorychess`, `the memory chess`). Report CTR at matched positions. Revert the title if home search clicks fall more than 15% while impressions hold within 10%. Note that the launch posts also lift the brand group.

## Start a round from the home page in one tap (P4)

**Depends on.** P2 and P3 merged. P3 first because both edit `page.tsx`, and P2 first so the round events measure the change.

**Files.**

- [ ] Edit `src/app/[locale]/page.tsx`.
- [ ] Edit `src/app/[locale]/game/page.tsx`.
- [ ] Edit `messages/*.json` under `home.cta` for one new key in all 24 locales.
- [ ] Edit `src/app/[locale]/game/__tests__/page.test.tsx`.

**Build.**

- [ ] Point the primary hero button at `/game?pieceCount=${DEFAULT_PRESET.pieceCount}&memorizeTime=${DEFAULT_PRESET.memorizeTime}`, importing `DEFAULT_PRESET` from `src/lib/game/configPrefill.ts`. This is prototype commit `802270e`.
- [ ] Add a secondary link under it, `home.cta.chooseSettings`, English value `Choose pieces and time`, that opens `/game` on the config screen.
- [ ] After the URL start in `game/page.tsx` reads the params, clear them with `history.replaceState`, so a refresh or New Game opens the config screen with the player's saved settings.

**You see.**

- [ ] One tap on the hero button at 375x812 shows the memorize screen with 6 pieces, and the address bar reads `/game`.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `page.test.tsx` gains a case that the URL start clears `pieceCount` and `memorizeTime` from the address. Run `npx jest src/app`.
- [ ] Run `npm run validate` and `npx jest`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Tap the hero button at 375x812. Save `p4-mobile-tap.png`. Pass when the memorize screen shows 6 pieces after one tap.
- [ ] Lane 2. Click the hero button at 1440x900. Save `p4-desktop-tap.png`. Pass when the memorize screen shows 6 pieces after one click.
- [ ] Lane 3. Tap the hero button on `/de`. Save `p4-de-tap.png`. Pass when the German memorize screen shows under `/de/game`.
- [ ] Lane 4. Tap `Choose pieces and time`. Save `p4-choose.png`. Pass when the config screen shows.
- [ ] Lane 5. Tap the header Play link. Save `p4-header-play.png`. Pass when the config screen shows, as before.
- [ ] Lane 6. Finish the one-tap round. Save `p4-result.png`. Pass when the result screen shows the score for 6 pieces.
- [ ] Lane 7. After the one-tap start, read the address bar. Save `p4-clean-url.png`. Pass when it reads `/game` with no query.
- [ ] Lane 8. Refresh during the memorize phase of a one-tap round. Save `p4-refresh.png`. Pass when the config screen shows instead of a new round.
- [ ] Lane 9. Focus the hero button with Tab and press Enter. Save `p4-keyboard.png`. Pass when the memorize screen shows.
- [ ] Lane 10. Run `npm run audit:adsense -- --base <base>` and read the canonical of `/game?pieceCount=6&memorizeTime=10`. Save `p4-audit.png`. Pass when the audit prints PASS with 0 broken links and the canonical is `/game`.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Largest Contentful Paint of `/game?pieceCount=6&memorizeTime=10` on a throttled mobile profile.
- [ ] Probe. Run `npm run measure:lcp` against that URL on trunk and head builds, five runs each, interleaved.
- [ ] Baseline. Record the trunk median LCP first.
- [ ] Rule. The head fails if its median LCP exceeds trunk by more than 100 ms.

**Review gate.** The operator reviews before merge.

- [ ] Copy lane 1, lane 4 and lane 7 screenshots into `.verify-evidence/phase1/p4-review-tap.png`, `p4-review-choose.png` and `p4-review-url.png`.
- [ ] Record a 30 to 60 second video of a phone-width visit from the home page through one full round. Save it as `.verify-evidence/phase1/p4-review.mp4`.
- [ ] Post the screenshots and the video in chat. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto current trunk after the verdict, patch-id unchanged.
- [ ] The owner stops at merge-ready. The operator merges with her click.
- [ ] Before deploy, record the baseline, the share of visitors who finished a round over the last 28 days, from the existing `sound_settings` event per visitor. Report organic search visitors separately. At about 270 visitors a week, two weeks can only detect a change of about 6 points, so treat the result as directional.
- [ ] Two and four weeks after deploy, report the share of visitors with a `round_complete` and the share of `round_start` events that reach `round_complete`, against the baseline, in `docs/adsense-resubmission.md`. A rise in starts with no rise in finished rounds is not a win.

## Close the program

- [ ] Every box above is checked with its evidence.
- [ ] The operator's launch posts are logged in the table in `docs/adsense-resubmission.md` with their dates.
- [ ] Reply to the operator with the report the execution playbook names.

## Appendix A. Prototype evidence

The one-tap start was proven on branch `proto/home-one-tap`, commit `802270e`, in worktree `.claude/worktrees/agent-ac8010151631450d1`. The change was one link in `src/app/[locale]/page.tsx`. It cut the path from the home page to the first memorize screen from two taps to one at 375x812 and 1440x900. Screenshots are in `.verify-evidence/proto-one-tap/` in that worktree, with the before state in `baseline/`. Jest passed 704 tests and the build passed. The AdSense audit failed only `/leaderboard` at 199 words, because that run had no leaderboard data.

The funnel hook points were found by reading the code. `sound_settings` already fires once per result, `/game` already auto-starts from `pieceCount` and `memorizeTime`, and the leaderboard route returns 200 only when a score is stored.

Two questions stay unproven until the data arrives. Whether one-tap start lifts finished rounds needs two to four weeks of events after P4 ships. Whether the new title and brand structured data win more home clicks needs two to four weeks of Search Console data after P3 ships.

## Appendix B. Alternatives rejected

- A new `autostart` parameter for /game lost to the existing `pieceCount` and `memorizeTime` start, which needs no new code.
- A live board inside the home hero lost on weight and on the AdSense audit, which fails hidden text and needs a 300-word server-rendered floor.
- Sending the in-memory tracker's events to GA lost to deleting it. It duplicates gtag calls and nothing reads it.
- Renaming `sound_settings` at once lost to firing both for four weeks, which keeps the weekly rounds series unbroken.
- Retitling all 24 locales lost for now. New machine-translated titles add risk before AdSense approval.
- A hero line naming the other Memory Chess games lost. It points visitors at other sites, and the brand is better built by saying what Memory Chess is.
- A `WebApplication` node lost. Without ratings it earns no rich result and can show as an invalid item in Search Console, and the brand entity comes from Organization and WebSite.
- The 58-character title `Chess Memory Trainer and Visualization Game | Memory Chess` lost to a 52-character one. Google cuts long titles from the end, where the brand sits.
- A seven-day wait before P4 lost to the existing round-finished event, which already gives a baseline.

## Appendix C. Risks

- P2 lands in the same file as P1, so P2 must branch after P1 merges. The owner watches for merge conflicts in `game/page.tsx`.
- P2 events can double-fire, because the game page effect depends on the whole game state. Lane 9 and the unit cases watch it.
- P3 moves the brand name to the end of the English title. That could cost clicks on `memory chess` while it wins clicks on descriptive searches. The owner watches both groups in Search Console for four weeks and reverts if total home clicks fall.
- P3 structured data must describe only what exists. It carries no ratings or reviews, and `sameAs` lists only profiles the operator confirms. Rich Results Test proves eligibility, not a knowledge panel, which needs off-site signals such as the launch posts using the exact name Memory Chess.
- P3 needs a square logo. The owner crops it from the existing social preview art and the operator approves it at the review gate.
- P4 skips the difficulty choice for the hero button. The secondary link and the header Play link keep that path, and lanes 4 and 5 prove them.
- P4 is judged on finished rounds against a 28-day baseline from the existing round-finished event, so it needs no waiting period. The launch posts change the visitor mix in the same weeks, so organic visitors are reported separately.

## Appendix D. Links and reading list

- Growth plan artifact at https://claude.ai/artifact/YVpg6BxHkBDfpBRFEWPxix.
- `docs/adsense-resubmission.md` for the traffic baseline and launch log.
- `.claude/skills/verify-memory-chess/SKILL.md` and its `features/leaderboard.md` for the fixture build.
- P2 gets `pstack/skills/how/SKILL.md` before editing the game page effects. No PR here needs `pstack/skills/interrogate/SKILL.md`.
- Each owner keeps a `decisions.tsv` trail per `pstack/skills/show-me-your-work/SKILL.md`, uncommitted, returned with its report.
