# Daily board program plan

Players get one shared daily board they can find without a new nav item. Its piece count and study time change each day on a weekly arc. The daily board gets a page at `/daily`, a button under Start round on `/game`, a dot on the Dashboard nav item with a ready card on the dashboard, and a Daily tab on `/leaderboard` that says when the board resets. Every leaderboard row, daily or not, records the player's skill rating at the moment they submit. Rows stored before this change read 1000.

The rule the program enforces is one daily setting per UTC day, computed by one pure function that the client, the server and the tests all call.

The PRs land in this order. D1 stores the data. D2 sets the daily schedule. D3 builds the `/daily` page. D4 adds the entry points. D5 adds the leaderboard tab.

## How to read this

One box is one unit of work. Every box names the evidence that checks it. A nested box is a sub-step of the box above it. Check a box only when its evidence exists, a file, a log line, a screenshot, a test run, or a SHA. The body is a how-to. The appendices explain and record.

The program runs `pstack/skills/poteto-mode/playbooks/autopilot-stack.md`. The stack bases on `feat/brain-lab-landing`, the head of PR #42, because the daily board exists only there. The operator lands the stack. Every PR stops at merge-ready.

The database migration in D1 is applied by the operator in the Supabase SQL editor with its runbook. No agent applies it.

Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

## Program checklist

### Arm the program

- [ ] State the protocol and this plan to the operator, then stop. Start execution only on the operator's explicit go.
- [ ] Read these from trunk at program start. Re-read them at every tick.
  - [ ] `git show origin/main:pstack/skills/poteto-mode/playbooks/autopilot-stack.md`
  - [ ] `git show origin/main:pstack/skills/swarm/SKILL.md`
  - [ ] `git show origin/main:pstack/skills/claude-in-chrome/SKILL.md`
  - [ ] `git show origin/main:pstack/skills/poteto-mode/playbooks/opening-a-pr.md`
  - [ ] `git show origin/main:.claude/skills/verify-memory-chess/SKILL.md`
- [ ] On the operator's go, arm the audit tick as `/loop 1h` with the tick prompt below. Never leave the cadence to memory.
- [ ] Use this tick prompt, verbatim. "Re-read the execution playbook from trunk. Audit the operation against it and fix drift in this tick. Probe every active lane and judge progress by side effects only. Stand down a stuck lane and dispatch its replacement now. Then post a short status message to the operator in chat only when the audit found a tracked change that no earlier status message reported, such as a PR opened, a code-ready head, a round launched or closed, a verdict, a merge, a stuck agent and the action taken, a blocker added or cleared, or a decision only the operator can make. Name every such change and nothing else. Do not repeat a table, the merged list, or an unchanged blocker. If the audit found none, end the turn with no reply text. Either way, log this tick's row in your decision trail. The row names the items reported, or none."
- [ ] On the operator's hold or stand-down, send every owner a zero-writes order at once.

### Spawn owners

- [ ] Spawn one owner per PR with the full lifecycle the execution playbook names.
- [ ] Follow this dependency graph. Each child bases on its parent branch.
  - [ ] D1 is first. It branches from `feat/brain-lab-landing`.
  - [ ] D2 after D1.
  - [ ] D3 after D2.
  - [ ] D4 after D3.
  - [ ] D5 after D4.
- [ ] Hold the file boundaries.
  - [ ] D1 touches only `schema/**`, `docs/migrations/**`, `src/app/api/leaderboard/**`, `src/lib/services/leaderboardService.ts`, `src/lib/leaderboard/**`, `src/components/leaderboard/LeaderboardTable.tsx`, `src/components/game/GameResult.tsx`, `messages/*.json` and their tests.
  - [ ] D2 touches only `src/lib/lab/daily.ts`, `src/lib/lab/dailyBoard.ts`, a new `src/lib/daily/schedule.ts`, the daily panel copy in `messages/*.json`, and their tests.
  - [ ] D3 touches only `src/app/[locale]/daily/**`, `src/components/daily/**`, a new `src/app/api/geo/**`, `src/app/sitemap.ts`, `messages/*.json` and their tests.
  - [ ] D4 touches only `src/components/game/GameConfig.tsx`, `src/components/ui/SiteNav.tsx`, `src/components/dashboard/**`, `src/lib/lab/dashboard.ts`, `messages/*.json` and their tests.
  - [ ] D5 touches only `src/components/leaderboard/**`, `src/app/[locale]/leaderboard/**`, `messages/*.json` and their tests.
- [ ] Hold the review gate. D1, D3, D4 and D5 change an interaction. They wait for the operator's review in chat with screenshots and a video before merge.

### PR mechanics, for every PR

- [ ] Resolve the forge once. Default to `gh`; if `command -v origin` succeeds and Origin can resolve the repository, use `origin pr` for every PR operation. Record any fallback to `gh`. Never require `gt`.
- [ ] Open the PR ready, never draft, per **Opening a PR**. Use the run's built-in PR tool when it has one, else `gh pr create --base <parent-branch>`. D1 targets `feat/brain-lab-landing`. Each later PR targets the branch of the PR before it.
- [ ] Run `npm run lint` and `npx tsc --noEmit` once before the PR-facing push. Push with hooks on.
- [ ] Run `/simplify` before each commit and `/no-comments` before review.
- [ ] Triage every Bugbot and security-reviewer comment per `../references/bugbot-triage.md`.
- [ ] Rebase onto the current parent branch before the code-ready report and babysit. Keep that merge base in fix rounds. Rebase again only at merge prep, on a `git merge-tree` conflict with the parent, or on a CI failure that comes from a change on the parent.
- [ ] Every new or changed string lands in all 24 files under `messages/` and passes `npm run validate`.
- [ ] Run Jest with `--testPathIgnorePatterns /node_modules/ /.next/` from a worktree under `.claude/worktrees/`, because the repo's Jest config ignores `/.claude/`.
- [ ] Run the full Jest suite once at every code-ready head and at every verdict, not only the targeted paths. A D2 verdict missed a stale `/game` test because only daily, lab and home suites ran.

### Verdict and merge, for every PR

- [ ] At the code-ready head SHA and at each later push that changes the patch, run the swarm per `pstack/skills/swarm/SKILL.md`. One gates lane. The ten live lanes from the PR's **Verify, live** block. The perf lane from its **Verify, perf** block. Two or more audit lanes, each with its own focus, that read the diff and the receipts and distrust the PR body. The root audits the receipts in the merge-ready report before the verdict.
- [ ] Clean only when every lane is `PASS`. Findings go back to the owner, including a defect that a lane filed as a note. A new head gets a fresh swarm and a fresh verdict, except for results that stay valid under the patch-id rule in `playbooks/shipping.md`.
- [ ] The root appends each clean PR to the stack on `feat/brain-lab-landing`. The operator lands it bottom-up. A result stays valid across a rebase only when the patch-id is unchanged, per `playbooks/shipping.md`.

### Boot recipe, for every live lane

Each live lane runs on its own cloud VM at the PR head. Drive through the `claude-in-chrome` skill.

- [ ] `git fetch origin <head-branch> && git checkout <head SHA>`.
- [ ] Run `npm ci`, then `npm run build && npx next start -p 4517`. Wait until `curl -s localhost:4517/game` returns 200.
- [ ] Lanes that need leaderboard data run the fake Supabase from `.claude/skills/verify-memory-chess/helpers/fake-supabase.mjs`, extended in D1 with the new columns. Lanes that need a given day set the clock with the Chrome DevTools emulation command, never by editing code.
- [ ] Deliver input only through the control skill's commands. Read state only through `localStorage`, the DOM and network logs.
- [ ] Save every screenshot to `/tmp/swarm-<pr-id>/worker-<n>/<slug>.png` and return the paths with the report.

## Store the skill rating and the daily day with every leaderboard row (D1)

**Depends on.** None.

**Files.**

- [ ] Create `schema/migrations/0004_leaderboard_rating_and_daily.sql`.
- [ ] Create `schema/migrations/0004_leaderboard_rating_and_daily_rollback.sql`.
- [ ] Create `docs/migrations/2026-10-leaderboard-rating-and-daily.md`.
- [ ] Edit `schema/leaderboard_schema.sql`.
- [ ] Edit `src/app/api/leaderboard/route.ts`.
- [ ] Edit `src/lib/services/leaderboardService.ts`.
- [ ] Edit `src/components/leaderboard/LeaderboardTable.tsx`.
- [ ] Edit `src/components/game/GameResult.tsx`.
- [ ] Edit `.claude/skills/verify-memory-chess/helpers/fake-supabase.mjs`.

**Build.**

- [ ] Add `skill_rating INTEGER NOT NULL DEFAULT 1000` with `CHECK (skill_rating >= 0)`. Existing rows take 1000.
- [ ] Add `daily_day DATE` and allow `'daily'` in the difficulty check. Add `CHECK ((difficulty = 'daily') = (daily_day IS NOT NULL))`.
- [ ] Add a partial index on `(daily_day, correct_pieces DESC, total_wrong_pieces ASC, solution_time ASC) WHERE difficulty = 'daily'`.
- [ ] Guard every statement so a second run is a no-op, matching `0001_leaderboard_country_code.sql`.
- [ ] The result screen sends the rating after the round's own change, as `skill_rating`. The player never types it.
- [ ] The API accepts `skill_rating` as an integer from 0 to 5000 and rejects anything else with 400.
- [ ] When the insert fails because the column is missing, retry without `skill_rating`, as the country retry already does, and log that the migration is outstanding.
- [ ] `LeaderboardTable` shows an ELO column after Player. A row without a rating shows 1000.

**You see.**

- [ ] `/leaderboard` reads Rank, Player, ELO, Pieces, Memorize time, Solution time, Date.
- [ ] A new submission stores the rating the result screen showed.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `src/app/api/leaderboard/__tests__/route.test.ts` gains a case per invalid rating (missing, negative, 5001, 12.5, a string) and a case that a valid rating reaches the insert. Run `npx jest --testPathIgnorePatterns /node_modules/ /.next/ -- src/app/api/leaderboard`.
- [ ] `schema/__tests__/` gains a case that runs the migration twice against the test database and reads 1000 from a row inserted before it.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Regression lane against trunk. Submit a Medium round to the leaderboard at trunk and head. Trunk has no rating column, so record that and gate the head. Save `submit-medium.png`. Pass when the head row shows the rating the result screen showed, and the trunk row stores as before.
- [ ] Lane 2. Load `/leaderboard` with fake rows that lack `skill_rating`. Save `old-rows.png`. Pass when every such row reads 1000.
- [ ] Lane 3. Play three rounds, submitting after each. Save `three-ratings.png`. Pass when the three rows show three different ratings matching each result screen.
- [ ] Lane 4. Post `skill_rating: -1` to `/api/leaderboard`. Save `reject-negative.png` of the response. Pass when the response status is 400.
- [ ] Lane 5. Post `skill_rating: "1200"`. Save `lane-5.png`. Pass when the response status is 400.
- [ ] Lane 6. Run the fake Supabase without the new column. Submit a round. Save `migration-outstanding.png`. Pass when the row stores and the server log says the migration is outstanding.
- [ ] Lane 7. Load `/leaderboard` at 390 px. Save `phone-columns.png`. Pass when the table scrolls inside its own box and the page body does not scroll sideways.
- [ ] Lane 8. Load `/de/leaderboard`. Save `de-columns.png`. Pass when every header around ELO is German and ELO itself stays ELO.
- [ ] Lane 9. Post a daily row with no `daily_day`. Save `lane-9.png`. Pass when the response status is 400.
- [ ] Lane 10. Submit a Hard round and check the country board standing. Save `standing.png`. Pass when the standing chip still reads the right rank.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Server time for `GET /api/leaderboard?difficulty=medium` with 5,000 fake rows.
- [ ] Probe. Twenty interleaved requests at trunk and head with `curl -w '%{time_total}'`.
- [ ] Baseline. Record the trunk median first.
- [ ] Rule. Fail when the head median exceeds the trunk median by more than 10 percent.

**Review gate.** The operator reviews before merge.

- [ ] Copy lane 1 and lane 7 screenshots into `docs/review/d1-review-*.png`.
- [ ] Record a 30 to 60 second video of a round submitted and its row on `/leaderboard`. Save it as `docs/review/d1-review.mp4`.
- [ ] Post the screenshots, the video and the migration runbook link in chat. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto the parent after the verdict, patch-id unchanged.
- [ ] The operator applies the migration with the runbook, then lands D1.

## Set each day's pieces and study time from a weekly arc (D2)

**Depends on.** D1.

**Files.**

- [ ] Create `src/lib/daily/schedule.ts`.
- [ ] Create `src/lib/daily/__tests__/schedule.test.ts`.
- [ ] Edit `src/lib/lab/daily.ts`.
- [ ] Edit `src/lib/lab/dailyBoard.ts`.
- [ ] Edit the `daily` copy in `messages/*.json`.

**Build.**

- [ ] Add `dailySettingOf(day)` in `schedule.ts`. It reads the weekday of the UTC day and draws pieces and seconds inside that weekday's band, with the day's existing seed. The bands are in Appendix A.
- [ ] Redraw once when the result equals the previous day's setting, so two days in a row never match.
- [ ] Replace every use of `DAILY_SETTING` with `dailySettingOf(day)`, then delete `DAILY_SETTING`.
- [ ] The home panel copy names the day's numbers through ICU arguments instead of the fixed "6 pieces and 10 seconds".

**You see.**

- [ ] On a Monday the home panel offers 4 or 5 pieces with 12 seconds. On a Saturday it offers 6 to 12 pieces with 2 to 6 seconds. On a Sunday it offers 12 to 32 pieces with 12 seconds.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `schedule.test.ts` asserts literal settings for seven named dates, one per weekday, and that 365 consecutive days stay inside their bands with no two neighbours equal. Run `npx jest --testPathIgnorePatterns /node_modules/ /.next/ -- src/lib/daily`.
- [ ] The Lab persona suites pass. Daily persona rounds stay pinned at 6 pieces and 10 seconds, so their stories and boards do not change.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Regression lane against trunk. Emulate Wednesday 2026-10-14 and open the daily board from the home panel at trunk and head. Save `wednesday.png`. Pass when trunk plays 6 pieces for 10 seconds and the head plays the Wednesday band.
- [ ] Lane 2. Emulate Monday 2026-10-19 and open the daily board. Save `weekday-monday.png`. Pass when pieces and the study clock match `dailySettingOf` for 2026-10-19.
- [ ] Lane 3. Emulate Tuesday 2026-10-20 and open the daily board. Save `weekday-tuesday.png`. Pass when pieces and the study clock match `dailySettingOf` for 2026-10-20.
- [ ] Lane 4. Emulate Wednesday 2026-10-21 and open the daily board. Save `weekday-wednesday.png`. Pass when pieces and the study clock match `dailySettingOf` for 2026-10-21.
- [ ] Lane 5. Emulate Thursday 2026-10-22 and open the daily board. Save `weekday-thursday.png`. Pass when pieces and the study clock match `dailySettingOf` for 2026-10-22.
- [ ] Lane 6. Emulate Friday 2026-10-23 and open the daily board. Save `weekday-friday.png`. Pass when pieces and the study clock match `dailySettingOf` for 2026-10-23.
- [ ] Lane 7. Emulate Saturday 2026-10-24 and open the daily board. Save `weekday-saturday.png`. Pass when pieces and the study clock match `dailySettingOf` for 2026-10-24.
- [ ] Lane 8. Emulate Sunday 2026-10-25 and open the daily board. Save `weekday-sunday.png`. Pass when pieces and the study clock match `dailySettingOf` for 2026-10-25.
- [ ] Lane 9. Two browsers on the same emulated day. Save `two-browsers.png`. Pass when both show the same pieces and seconds.
- [ ] Lane 10. Emulate 23:59:30 UTC, open the board, play past midnight. Save `midnight.png`. Pass when the round keeps the setting it opened with.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Time to compute the setting and board for one day.
- [ ] Probe. A Node script that calls `dailyFen` for 365 days at trunk and head, five interleaved runs.
- [ ] Baseline. Record the trunk median first.
- [ ] Rule. Fail when the head median per day exceeds 5 ms or exceeds trunk by more than 25 percent.

**Review gate.** None. D2 is not review-gated.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto the parent after the verdict, patch-id unchanged.
- [ ] The root appends D2 to the stack.

## Build the daily page with its join form (D3)

**Depends on.** D2.

**Files.**

- [ ] Create `src/app/[locale]/daily/page.tsx` and `layout.tsx`.
- [ ] Create `src/components/daily/` for the board card, the result card, the join form and today's top rows.
- [ ] Create `src/app/api/geo/route.ts`.
- [ ] Edit `src/app/sitemap.ts`.
- [ ] Edit `messages/*.json`.

**Build.**

- [ ] Follow the approved design artifact. Before playing, the board is hidden and the card shows the day's pieces, seconds and one try. After playing, the card shows the score, the square grid and the share row.
- [ ] The join form asks for name and country. Name follows the existing 4 to 16 character rule. Country starts from `/api/geo`, which returns the two-letter code from `x-vercel-ip-country`, else the region of `navigator.languages`, else empty. A country the player picked is remembered and wins over the guess. The form says where the country came from, with a Change control.
- [ ] Joining posts a `daily` row with `daily_day`, the day's setting and the rating. The server checks pieces and seconds against `dailySettingOf(daily_day)` and accepts a day only when it is today or yesterday within 10 minutes of midnight.
- [ ] Today's top 10 and the player's rank sit beside the card. A full board lives on `/leaderboard`.
- [ ] The page renders in all 24 locales. The play button opens `/game` with the daily source in every locale, replacing the English-only gate.

**You see.**

- [ ] `/daily` before play shows the hidden board, the day's setting and the reset countdown. After play and join it shows the player's row highlighted with the rating.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Route tests reject a daily row whose pieces or seconds disagree with the day, and a day other than today. Run `npx jest --testPathIgnorePatterns /node_modules/ /.next/ -- src/app/api`.
- [ ] Component tests cover the country order of precedence with literal inputs, `SG` from geo, `BR` from `pt-BR`, empty from bare `en`, and a stored `JP` beating geo `SG`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Regression lane against trunk. Open `/daily` at trunk and head. Trunk has no page, so record the 404 and gate the head. Save `daily-open.png`. Pass when the head shows the hidden board, the setting and the countdown.
- [ ] Lane 2. Play today's board from `/daily`. Save `daily-played.png`. Pass when the result card shows the square grid and no piece positions.
- [ ] Lane 3. Join with a name and the prefilled country. Save `daily-joined.png`. Pass when the row appears with the rating and the right flag.
- [ ] Lane 4. Send `x-vercel-ip-country: SG` through a local proxy. Save `geo-sg.png`. Pass when the country reads Singapore with the source line.
- [ ] Lane 5. No geo header, browser language `pt-BR`. Save `lane-5.png`. Pass when the country reads Brazil.
- [ ] Lane 6. Pick Japan, reload, send geo `SG`. Save `lane-6.png`. Pass when the country stays Japan.
- [ ] Lane 7. Try to play twice on one day. Save `one-try.png`. Pass when the second open shows the played state.
- [ ] Lane 8. Load `/de/daily` and `/ja/daily`. Save `locales.png`. Pass when no English string shows.
- [ ] Lane 9. Load `/daily` at 390 px in dark mode. Save `phone-dark.png`. Pass when nothing scrolls sideways and text contrast holds.
- [ ] Lane 10. Post a daily row with yesterday's setting for today. Save `lane-10.png`. Pass when the response status is 400.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Largest Contentful Paint and layout shift on `/daily`, plus the same on `/game` as the trunk-side reference.
- [ ] Probe. Five interleaved Lighthouse mobile runs on `/game` at trunk and `/daily` and `/game` at head.
- [ ] Baseline. Record trunk `/game` first.
- [ ] Rule. Fail when `/daily` LCP exceeds 2.5 s or CLS exceeds 0.1, or when head `/game` regresses either by more than 10 percent.

**Review gate.** The operator reviews before merge.

- [ ] Copy lanes 1, 2, 3 and 9 screenshots into `docs/review/d3-review-*.png`.
- [ ] Record a 30 to 60 second video of opening, playing and joining. Save it as `docs/review/d3-review.mp4`.
- [ ] Post the screenshots and the video in chat. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto the parent after the verdict, patch-id unchanged.
- [ ] The root appends D3 to the stack.

## Point players to the daily board from game, nav and dashboard (D4)

**Depends on.** D3.

**Files.**

- [ ] Edit `src/components/game/GameConfig.tsx`.
- [ ] Edit `src/components/ui/SiteNav.tsx`.
- [ ] Edit `src/components/dashboard/Dashboard.tsx` and `src/lib/lab/dashboard.ts`.
- [ ] Edit `messages/*.json`.

**Build.**

- [ ] Under Start round on `/game`, add a secondary button that links to `/daily`. Unplayed, it reads the day's setting and the time left, for example "Today's board, 7 pieces, 9 s, 4 h 12 min left". Played, it reads "Next board in 4 h 12 min".
- [ ] Show a dot on the Dashboard nav item while today's board is unplayed on this device. Give the link an accessible name that says so.
- [ ] At the top of `/dashboard`, while today's board is unplayed, show a card that says the daily board is ready, with its setting and a Play button to `/daily`. Hide it once played.
- [ ] One hook reads the daily state for all three, so they never disagree.

**You see.**

- [ ] A visitor who has not played today sees the dot, the dashboard card and the countdown button. After playing, the dot and card are gone and the button counts down to the next board.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Tests render each surface with literal records for unplayed, unfinished and played, and assert the visible text. Run `npx jest --testPathIgnorePatterns /node_modules/ /.next/ -- src/components`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Regression lane against trunk. Open `/game` at trunk and head with nothing played. Save `game-entry.png`. Pass when the head shows the countdown button directly under Start round and trunk shows none.
- [ ] Lane 2. Click the button. Save `lane-2.png`. Pass when `/daily` opens.
- [ ] Lane 3. Watch the countdown for 70 seconds. Save `countdown.png`. Pass when the minutes tick down once and the layout does not move.
- [ ] Lane 4. Look at the nav before playing. Save `nav-dot.png`. Pass when the Dashboard item shows the dot and its accessible name mentions the daily board.
- [ ] Lane 5. Open `/dashboard` before playing. Save `dashboard-ready.png`. Pass when the ready card is the first thing under the page title.
- [ ] Lane 6. Play the daily board, return to `/game` and `/dashboard`. Save `after-play.png`. Pass when the dot and card are gone and the button reads the next board time.
- [ ] Lane 7. Emulate 23:59:50 UTC with the board played. Save `lane-7.png`. Pass when the button flips to the unplayed state after midnight without a reload.
- [ ] Lane 8. Open the board and leave before the result. Save `lane-8.png`. Pass when all three surfaces show the played state, since the try is used.
- [ ] Lane 9. Load `/game` at 390 px. Save `phone-game.png`. Pass when both buttons fit and nothing scrolls sideways.
- [ ] Lane 10. Load `/ko/game` and `/ko/dashboard`. Save `lane-10.png`. Pass when the new strings are Korean.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Layout shift on `/game` and `/dashboard` at 390 px and 1440 px.
- [ ] Probe. `npm run lab:cls`, extended with the two pages, five interleaved runs at trunk and head.
- [ ] Baseline. Record the trunk worst case first.
- [ ] Rule. Fail when any head case exceeds 0.01 CLS or the trunk worst case, whichever is larger.

**Review gate.** The operator reviews before merge.

- [ ] Copy lanes 1, 4, 5 and 6 screenshots into `docs/review/d4-review-*.png`.
- [ ] Record a 30 to 60 second video from the nav dot to the dashboard card to playing. Save it as `docs/review/d4-review.mp4`.
- [ ] Post the screenshots and the video in chat. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto the parent after the verdict, patch-id unchanged.
- [ ] The root appends D4 to the stack.

## Add a Daily tab to the leaderboard with the reset time (D5)

**Depends on.** D4.

**Files.**

- [ ] Edit `src/components/leaderboard/LeaderboardTabs.tsx` and `LeaderboardTable.tsx`.
- [ ] Edit `src/app/api/leaderboard/route.ts` and `src/lib/services/leaderboardService.ts`.
- [ ] Edit `messages/*.json`.

**Build.**

- [ ] Add a Daily tab before Easy. It lists today's daily rows ranked by pieces right, then fewest wrong, then shortest solution time.
- [ ] Under the tabs, the Daily tab shows the day's setting and when the board resets, in UTC and in the viewer's local time, with a live countdown.
- [ ] Columns match the other tabs. Rank, Player, ELO, Pieces, Memorize time, Solution time, Date.
- [ ] `GET /api/leaderboard?difficulty=daily` reads today's UTC day only. A `day` parameter is not part of this PR.

**You see.**

- [ ] `/leaderboard` opens on Medium as today. Choosing Daily shows today's rows and "Resets at 00:00 UTC, 08:00 your time, in 4 h 12 min".

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Service tests assert the daily query filters on today's `daily_day` and orders by the three score columns, with literal fake rows across two days. Run `npx jest --testPathIgnorePatterns /node_modules/ /.next/ -- src/lib/services src/components/leaderboard`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on `sonnet` at the PR head, per the boot recipe.

- [ ] Lane 1. Regression lane against trunk. Open `/leaderboard` at trunk and head. Trunk has no Daily tab, so record that and gate the head. Save `tabs.png`. Pass when Daily shows today's rows and the other tabs match trunk.
- [ ] Lane 2. Seed rows for yesterday and today. Save `lane-2.png`. Pass when only today's appear.
- [ ] Lane 3. Read the reset line in Singapore time. Save `reset-sgt.png`. Pass when it reads 08:00 local.
- [ ] Lane 4. Read the reset line in New York time. Save `lane-4.png`. Pass when it reads 20:00 local the previous evening.
- [ ] Lane 5. Watch the countdown for 70 seconds. Save `lane-5.png`. Pass when it ticks without layout shift.
- [ ] Lane 6. Emulate midnight UTC with the tab open. Save `rollover.png`. Pass when the table empties for the new day and the countdown restarts at 24 h.
- [ ] Lane 7. Join from `/daily`, then open the tab. Save `lane-7.png`. Pass when the player's row shows with the rating.
- [ ] Lane 8. Load `/es/leaderboard`. Save `lane-8.png`. Pass when the tab and reset line are Spanish.
- [ ] Lane 9. Load at 390 px in dark mode. Save `phone-dark.png`. Pass when the table scrolls in its own box.
- [ ] Lane 10. Run with no Supabase. Save `lane-10.png`. Pass when the Daily tab shows the existing unavailable state.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Server time for the Medium query at trunk and head, plus the Daily query at head with 5,000 daily rows.
- [ ] Probe. Twenty interleaved `curl -w '%{time_total}'` requests per query.
- [ ] Baseline. Record the trunk Medium median first.
- [ ] Rule. Fail when head Medium exceeds trunk by more than 10 percent, or when the Daily median exceeds 300 ms.

**Review gate.** The operator reviews before merge.

- [ ] Copy lanes 1, 3 and 9 screenshots into `docs/review/d5-review-*.png`.
- [ ] Record a 30 to 60 second video of switching to Daily and watching the countdown. Save it as `docs/review/d5-review.mp4`.
- [ ] Post the screenshots and the video in chat. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Rebased onto the parent after the verdict, patch-id unchanged.
- [ ] The root appends D5 to the stack.

## Close the program

- [ ] Every box above is checked with its evidence.
- [ ] Reply to the operator with the report the execution playbook names.

## Appendix A. Prototype evidence

No prototype ran before this plan. The operator set the Saturday and Sunday bands and the ELO label on 2026-10-13. D2's tests pin every band.

The weekly arc. Every day uses one seed, so the whole world gets the same setting. Each weekday has a band, and the seed picks a point inside it.

| UTC day | Pieces | Study seconds | Seconds per piece | Why |
| --- | --- | --- | --- | --- |
| Monday | 4 to 5 | 12 | 2.4 to 3.0 | An easy start keeps the streak alive after the weekend |
| Tuesday | 5 to 6 | 10 | 1.7 to 2.0 | Close to the Medium preset players know |
| Wednesday | 6 to 7 | 10 | 1.4 to 1.7 | The middle of the week |
| Thursday | 7 to 8 | 9 | 1.1 to 1.3 | Builds pressure |
| Friday | 8 to 9 | 8 | 0.9 to 1.0 | The fast board |
| Saturday | 6 to 12 | 2 to 6 | 0.2 to 1.0 | The flash board, a glance and then rebuild |
| Sunday | 12 to 32 | 12 | 0.4 to 1.0 | The hardest board of the week, up to a full set |

The rating change already scales with piece count, so a hard Sunday is worth more rating than an easy Monday. Fairness holds because every player on the leaderboard for a day played the same setting. Players see the setting before they open the board, on the `/game` button and the dashboard card.

Unproven. Whether the bands feel right. Watch daily completion and accuracy by weekday in the first two weeks and retune the bands in `schedule.ts`.

## Appendix B. Alternatives rejected

- A second table for daily rows. One table keeps one ranking path and one submission path. The daily rows differ only by `daily_day`.
- Reading the daily day from `created_at`. A round started at 23:59 UTC and submitted after midnight would land on the wrong day. `daily_day` costs one more column than the operator asked for, and it is the only way to file late submissions correctly.
- Fully random pieces and seconds each day. A random 14-piece board on a Monday breaks streaks and gives players no rhythm to plan around.
- A Daily item in the nav. The operator asked to keep the nav short. The dot on Dashboard and the `/game` button carry the entry instead.
- Prefilling country from the site language. A German page is read in three countries. The connection is the only signal of where the player is.

## Appendix C. Risks

- D1. The migration runs on production by hand. The guarded statements make a re-run safe, and the insert retry keeps submissions working if the code ships first. The owner writes the rollback and tests it on a copy.
- D1. A rating is self-reported by the browser, like every other leaderboard field today. The 0 to 5000 bound limits nonsense. A signed rating is out of scope.
- D2. Changing the daily setting changes daily persona fixtures. The owner pins those rounds' settings rather than reworking persona stories.
- D3. One try per day is enforced per device only. A player can submit from a second device. A device token and a unique key on day and token are the follow-up.
- D3. Removing the English-only gate on daily links needs translated daily copy in every locale first. The owner lands the copy before lifting the gate.
- D4. The nav dot reads device storage on every page. The read must stay synchronous and cheap, or the nav will shift on load.

## Appendix D. Links and reading list

- The approved page design, https://claude.ai/artifact/PibhYAbFR7mZVbXvujMJBX
- `docs/migrations/2026-09-leaderboard-country-code.md` for the migration runbook shape.
- `src/lib/lab/daily.ts` and `src/lib/lab/dailyBoard.ts` for today's daily logic.
- `.claude/skills/verify-memory-chess/SKILL.md` for driving the app.
- D1 and D3 get `pstack/skills/interrogate/SKILL.md` before code-ready, since they change the database and the submission contract.
- Keep the decision trail per `pstack/skills/show-me-your-work/SKILL.md` in `docs/plans/daily-board-trail.md`.
