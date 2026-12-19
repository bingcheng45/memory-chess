# Experiments

Every change that is meant to move a number is written down here first, one entry each, before it ships. An idea that serves none of the three principles does not get an entry and does not get built.

Principles:

1. **More users.** More people arrive and find the game.
2. **Retention.** More people come back and keep playing.
3. **Conversion and monetization.** More visitors act on a support, affiliate or paid offer.

Baselines were read on 2026-12-19 from GA4 (property 483086308), PostHog (project 675523) and Search Console, covering the 28 days to 2026-12-18. PostHog numbers exclude China and Singapore-on-iPhone-Safari traffic.

## How to read a result

- **Window.** Compare the check-back window against the 28-day baseline, or against the same weekdays, never against one day.
- **Sample.** A test with fewer events than its minimum sample is "not enough data", not a pass or a fail. Extend it once, by the same length, then decide.
- **Safari and returns.** Players are anonymous. The first-round day lives in `localStorage` (`memory-chess-storage`). Safari deletes that after about 7 days without a visit, and a new device or private window is a new player. So every return rate here is a floor, and day-7 is hit hardest. Compare return rates before and after on the same measurement, never against an outside number. For day-7 reads, report the iOS and Safari share next to the number, and use the Chrome and Android only rate as the cleaner read.
- **Bots.** Drop China and Singapore-iOS-Safari traffic from PostHog reads, as in the baselines.
- **Decision rule.** Every entry names what happens on a pass (what we build next) and on a fail (exactly what we hide, remove or shrink). A fail is carried out on the check-back date, not argued.

## Entry template

```
### E<n>. <name>
- Status: planned | live | passed | failed | not enough data
- Principle served: 1 | 2 | 3
- Hypothesis: If we X, then Y moves from A to B because Z.
- Metric and source: <event or query>, <GA4 | Search Console | PostHog>, baseline today <number>
- Pass: <number>   Fail: <number>   Minimum sample: <number>
- Live from: <date>   Check back: <date>
- Decision, pass: <what we do next>
- Decision, fail: <what exactly we hide, remove or shrink>
- Tracking added: <events and properties>
- Safari and storage note: <how it affects this test>
- Result: <filled in on the check-back date>
```

## Decisions

### D1. Pause new articles
- Principle served: none today. The article pages earn almost no landings (the Magnus Carlsen article had 30 landing sessions and a 7% round-start rate, no other article reached the top landing pages), and with AdSense paused they do not reach principle 3 either.
- Decision, 2026-12-19: no new articles and no new article translations until a Search Console read shows article pages above 100 clicks a month in total, or the owner restarts the program. Existing articles stay live. Changing this needs a new entry here.

<!-- E1 starts -->

### E1. Search titles and descriptions for three guides
- Status: planned
- Principle served: 1 (more users). The pages already rank (average positions 9.4, 12.2 and 8.8) and show up 4,284 times in 28 days, but few searchers click. This changes only what the search result says.
- Hypothesis: If we rewrite the English title and meta description of the blindfold, calculation and coordinates guides to match the wording searchers use and to name a concrete outcome, then their combined Search Console click rate moves from 1.9% to 3.0% or more, because the result will read as the answer to the query instead of a generic guide name.
- Metric and source: Search Console, Pages report, clicks divided by impressions for the three URLs combined (query-independent), 28-day window. Baseline 28 days to 2026-12-18:

  | Page (`/learn/...`) | Clicks | Impressions | CTR | Position |
  | --- | --- | --- | --- | --- |
  | `blindfold-chess-training-for-beginners` | 42 | 2,033 | 2.1% | 9.4 |
  | `chess-calculation-exercises-for-beginners` | 25 | 1,154 | 2.2% | 12.2 |
  | `chess-coordinates-practice` | 16 | 1,097 | 1.5% | 8.8 |
  | Combined | 83 | 4,284 | 1.9% | |

- Pass: combined CTR >= 3.0% (about +50 clicks a month at today's impressions)   Fail: combined CTR <= 2.2%   Minimum sample: 3,500 combined impressions in the window. Under 2,500 is "not enough data". Between 2.2% and 3.0% is also not a pass: extend once by 28 days.
- Live from: deploy date, fill in   Check back: early read 14 days after deploy, decision 28 days after deploy. Google needs about 2 to 4 weeks to recrawl and show new titles, so the 14-day read is a direction check only and does not decide anything.
- Decision, pass: copy the winning pattern (query wording first, then a concrete count or time in the title, outcome in the description) to the other low-CTR guides, in this order of impressions: `how-to-stop-blundering-in-chess` (2,059 impressions, 3 clicks, 0.1%), `how-to-see-the-whole-board-in-chess` (935, 0.9%), `memory-chess-vs-lichess-coordinate-trainer` (894, 0.4%), `how-many-chess-puzzles-a-day` (641, 0%), `how-to-get-better-at-chess-for-beginners` (623, 0.2%), `how-to-analyze-chess-games-for-beginners` (495, 0%), `how-to-think-in-chess-for-beginners` (406, 1%). Each is its own small metadata change, checked the same way. The rewrites go through the same `searchTitle` and `searchDescription` fields.
- Decision, fail: revert the metadata commit. Run `git revert <merge-or-commit-sha>` on the three guide files and `learnMetadata.test.ts` (the commit is titled "feat(seo): rewrite search titles for three guides"), or paste the old strings below back by hand. Do not rewrite the titles a third time on a guess. The remaining low-CTR guides stay as they are and we look at their snippets (rich results, sitelinks) instead.
- Old strings (kept here and in git):
  - Blindfold: title "Blindfold Chess Training: 5-Week Plan + Trainer"; description "Blindfold chess training in about five weeks: 3 to 6 minutes of drills a day, a pass mark for each of four stages, and a free browser trainer to practise on."
  - Calculation: title "Chess Calculation Exercises for Beginners"; description "Chess calculation exercises for beginners: compare two candidate moves two plies deep, ask who can capture on each landing square, then check on a board." (no separate search copy, the page title and description were used)
  - Coordinates: title "Chess Coordinates Practice: Free Trainer + Drills"; description "For chess coordinates practice, learn eight anchor squares and a colour rule, then name squares aloud in 4-piece, 12-second rounds until five are clean."
- New strings (title is shown with the " | Memory Chess" suffix, so each stays under 49 characters; descriptions are under 155):
  - Blindfold: "Blindfold Chess Training: How to Learn in 5 Weeks"; "How to learn blindfold chess in about five weeks: 3 to 6 minutes of drills a day, four stages with a pass mark each, and a free trainer to practise on."
  - Calculation: "Chess Calculation Exercises: 3 Beginner Drills"; "How to calculate in chess: compare two candidate moves two plies deep, check who can capture where you land, then do three drills in 20 minutes."
  - Coordinates: "Chess Coordinates Practice: No More Counting"; "Chess coordinates practice without counting: learn eight anchor squares and a colour rule, then name squares in 12-second rounds until five are clean."
- Why these words: Search Console names the query for only part of the clicks, so this is the visible part. Blindfold: "blindfold chess training" (62 impressions), "how long does it take to learn blindfold chess" (31), "blind chess practice" (23), "how to learn blindfold chess" (20). Calculation: "chess calculation exercises" (40), "chess formula" (25), "how to calculate in chess" (22), "plies in chess" (10). Coordinates: "chess coordinate training" (70), "chess coordinates practice" (42), "chess coordinates" (32), "chess square names practice" (31). Every claim (five weeks, three drills in 20 minutes, 12-second rounds, eight anchor squares) is in the guide body, which is unchanged.
- Tracking added: none. Search Console is the source and no analytics event applies. Canonical, Open Graph, X card and JSON-LD all read the same `searchTitle` and `searchDescription`, so they change together (pinned by `learnMetadata.test.ts`).
- Safari and storage note: not applicable. This is a click-through metric measured by Google, with no return-visit measure.
- Scope and caveats: English only. The `searchTitle` and `searchDescription` fields are English-only by design (see `searchTitleOf` in `src/lib/seo/learn/text.ts`). Only the blindfold guide has translations (de, es, fr, pt-BR, ru) and those keep their own titles, because Search Console shows almost no non-English impressions for these three URLs. Position drifts over four weeks and also moves CTR, so a read near the 3.0% line is checked against the position column before it is called.
- Note, "memory chess game" query (16 clicks, 1,614 impressions, 1.0%): the ranking page is the home page (14 clicks, 1,552 impressions, 0.9%, position 4.1), and `/game` takes 2 clicks from 274 impressions. The home title is not changed here, because the home page brings 728 of the 1,290 clicks. A separate entry is needed before anyone touches it.
- Result: filled in on the check-back date.

<!-- E1 ends -->

<!-- E2 starts -->
### E2. Daily-board prompt after round 3
- Status: planned
- Principle served: 2 (retention). A daily board gives a reason to come back on a schedule, which the game does not offer at the moment a new player is most engaged.
- Hypothesis: If we show one line, "Today's daily board is open", with a Play today's board link on the result screen after a device's third round on its first day (and after any round on a later day while today's board is unplayed, at most once a local day), then daily-board uptake among finishers moves from about 6.6% to 15%, and 7-day return moves up by 2 points, because daily players returned about 31% of the time against about 11% overall (a correlation, not proof) and nothing now asks a new player to come back on a schedule.
- Metric and source: all PostHog, project 675523, China and Singapore-iOS-Safari excluded, test accounts filtered.
  - Primary, uptake: devices with `round_start` where `round_source` = `daily`, divided by devices with a game `round_complete`, same window. Baseline today 61 / 930 = 6.6% (28 days to 2026-12-18).
  - Primary, click-through: devices with `daily_prompt_click` divided by devices with `daily_prompt_shown`. Baseline: none, new event.
  - Secondary, return: first-round cohorts with a `round_complete` 1 to 7 days later. Baseline 9 to 12.5%, about 11%, cohorts of 132 to 237 devices. Read on Chrome and Android only.
  - Context: `daily_come_back_shown` counts the come-back line under a daily result; split `daily_prompt_shown` by `trigger` to see round3 against later_day.
- Pass: uptake >= 12% and click-through >= 8% of shown.   Fail: uptake < 8% or click-through < 3%.   Between the two: not enough data, extend once by 14 days.   Minimum sample: 400 finishing devices and 200 devices shown the prompt in the window.
- Live from: the deploy date (not deployed yet).   Check back: deploy + 28 days (2027-01-17 if deployed 2026-12-20), early read at deploy + 14 days (2027-01-03). The early read can only stop a clear fail (click-through under 1%), never call a pass.
- Decision, pass: build the evening reminder next (a daily nudge at a set local time, after the calendar file in `RemindMe`), then a streak line on the result screen ("Daily streak: n days") from the existing streak data.
- Decision, fail: set `DAILY_PROMPT_ENABLED = false` in `src/lib/daily/dailyPrompt.ts` on the check-back date (one line; it hides both the prompt and the come-back line), then two weeks later delete `DailyPrompt.tsx`, the `useComeBack` hook in `DailyCard.tsx`, `src/lib/daily/dailyPrompt.ts` and the `dailyPrompt` strings in all 24 `messages/*.json`.
- Tracking added: `daily_prompt_shown` {`trigger`: `round3` | `later_day`, `rounds_played`: `1` | `2-5` | `6+`}, `daily_prompt_click` {`trigger`}, `daily_come_back_shown` {}. No new start event: a daily board start is already `round_start` with `round_source` `daily`, sent when the board's countdown ends, so that is the scorecard's "daily board opened" signal.
- Safari and storage note: uptake and click-through are read inside one session, so Safari clearing storage after about 7 idle days does not bias them, which is why they are the primary metrics. Three things are lost with storage on Safari, and each fails safe or is read around: the round count and first-round day (a wiped device starts again at round 1, so it can see the round3 prompt a second time), the day the prompt was last shown (it can show again the next time), and the day today's board was opened (harmless: a wipe follows about 7 idle days, so today's board cannot have been opened before it). Private windows lose all three at once and behave like a new device. D7 return on iOS Safari is unreliable for this test, because a returning Safari player whose storage was cleared reads as a new device, so D7 is read on Chrome and Android only, with the iOS and Safari share reported next to it.
- Result: to be filled in on the check-back date.
<!-- E2 ends -->

<!-- E3 starts -->
### E3. Memory Chess on CrazyGames
- Status: planned. The upload is built (`npm run build:crazygames`, see docs/plans/crazygames-submission/BUILD.md). Nothing is submitted. The owner makes the account and submits.
- Principle served: 1 (more users) and 3 (monetization, through CrazyGames' revenue share), and only if CrazyGames accepts the game. Acceptance odds are unknown: we have no signal from their QA, and a quiet memory puzzle may miss their quality bar. If they reject it, it serves none of the three, and the cost so far is one build script.
- Hypothesis: If we get accepted and live on CrazyGames, then monthly rounds from portal players move from 0 to 5,000 or more a month within 8 weeks, because portals bring people who are looking for a game to play (our own site plays about 11,000 rounds a month today, a guess). Revenue, a guess: 5 to 40 USD a month, and only once the game is in Full Launch, because Basic Launch shows no ads and pays nothing.
- Metric and source: plays, day-1 return and revenue on the CrazyGames developer dashboard, read by the owner. Not in GA4 or PostHog. Baseline today: 0 plays. A CrazyGames play is one game opened, which holds one round or more, so plays are a floor on rounds.
- Pass: 3,000 plays or more in the first 4 weeks live, and day-1 return of 10% or more on their dashboard.   Fail: under 800 plays in the first 4 weeks.   Minimum sample: 800 plays. Between 800 and 3,000 plays, or 3,000 plays with day-1 under 10%, is not a pass: extend once by 4 weeks, then decide.
- Live from: not live (the owner writes the date CrazyGames publishes it).   Check back: 28 days after go-live.
- Decision, pass: build the second portal (Y8, per docs/plans/game-portals.md) and a portal-only first round that picks the difficulty for the player instead of showing the settings form. Then the Full Launch work CrazyGames needs for revenue: the SDK's mute setting, its Data module for saves, and its ad calls.
- Decision, fail: stop portal work. Leave `npm run build:crazygames` and its SDK hook in place, since neither costs anything (the site never loads the SDK, and the hook does nothing without it). Remove nothing else. The owner may unlist the game on the CrazyGames dashboard.
- Tracking added: none in our analytics. The /portal page loads neither GA4 nor PostHog, and the upload has no server, so it has no /relay to send events through; a `portal` property would never arrive. This is a known gap: we see portal players only through the CrazyGames dashboard. The build does report to CrazyGames' SDK: `loadingStart` once the SDK is ready, `loadingStop` when the game is on screen, `gameplayStart` when a round starts (countdown, study, rebuild) and `gameplayStop` when its score shows. CrazyGames uses these for play time and for the initial download size.
- Safari and storage note: portal players' rating and history live in `localStorage` on CrazyGames' game domain, and CrazyGames counts its own day-1 and day-7 return with its own accounts and tracking. Our first-round-day key plays no part, so the floor rule above does not apply here. Use their dashboard's day-1 and day-7 only, and never compare them with our 6 to 7% day-1 floor.
- Result:

<!-- E3 ends -->

<!-- E4 starts -->
### E4. Pro interest button (fake door)
- Status: planned (built, not deployed)
- Principle served: 3. It also decides whether a paid tier is worth building at all.
- Hypothesis: If we show one quiet "Memory Chess Pro, not built yet, I'd want this" row on the dashboard to players with 10 or more rounds, then distinct devices that click move from 0 to at least 20 in 28 days, because heavy players already value stats, backup and export (score_submit reaches 27% of returners, the dashboard is viewed by 30% of returners).
- Metric and source: `pro_interest_click` and `pro_interest_view`, PostHog, distinct devices (anonymous id). Baseline today 0 clicks, 0 views (the row does not exist). Eligible pool: about 225 devices with 10+ rounds per 28 days, plus returning ones. Guess, not measured: 5 to 10% of viewers click.
- Pass: at least 20 click devices AND click devices / view devices >= 5%, with at least 200 viewing devices.
- Fail: fewer than 8 click devices, or click / view < 2%, with at least 200 viewing devices.
- Minimum sample: 200 viewing devices. Under 200 viewers on day 28 is "not enough data": extend once by 28 days, then decide.
- Live from: the deploy date (not yet deployed; approval needed). Early read: 14 days after deploy. Check back: 28 days after deploy.
- Decision, pass: write a one-page Pro scope and price test (still no payment, no email capture) and decide the first paid feature from the heaviest-used items (stats depth, sync, ad-free).
- Decision, fail: set `PRO_INTEREST_ENABLED = false` in `src/lib/proInterest.ts` (one line; it removes the row and both events), then delete `DashboardProInterest` and the `dashboard.proInterest` strings in the next cleanup. Drop the Pro idea until traffic doubles.
- Tracking added: `pro_interest_view { rounds_played: 10-24 | 25-99 | 100+ }` once per browser session when the row is half on screen; `pro_interest_click { rounds_played, surface: dashboard }`. Documented in docs/analytics.md. `surface` replaces the requested `source` because GA4 reads `source` as traffic source.
- Safari and storage note: the "Noted" state and the 10-round gate live in `localStorage`. When Safari clears it after about a week idle, a clicker may see the button again and press it a second time (small over-count of click events), and a heavy player drops below 10 rounds and may never see the row (under-count of eligible viewers). Count distinct anonymous ids, not events. The two errors are small against thresholds of 20 devices and 5%, so thresholds are unchanged. Read iOS and Safari share next to the result.
- Honesty rule: the row says it is not built, never mentions a price, never asks for email or money, and the thank-you line says the click is only counted. If wording ever implies availability, that is a bug.
- Result: (fill in on the check-back date)

<!-- E4 ends -->

<!-- E5 starts -->
### E5. Weekly scorecard and Monday review
- Status: planned
- Principle served: none directly. It serves all three by making every other decision measurable, and it is kept only while it does. Honest label: process, not product.
- Hypothesis: If we run a 30 minute Monday review from one scorecard, then dated funnel decisions move from 0 recorded to at least 1 per week for 6 weeks, because the numbers are in one place and the review ends in a written decision.
- Metric and source: count of weeks with a dated decision entry in `docs/weekly-review/` (the repo), plus experiments checked on their check-back date. Baseline today: 0 recorded decisions, 0 weekly files other than the draft `2026-12-21.md`.
- Pass: decisions in at least 5 of 6 weeks, and every experiment checked on its check-back date.   Fail: decisions in fewer than 3 of 6 weeks.   Minimum sample: 6 weeks (weeks of 2026-12-21 to 2027-01-25).
- Live from: 2026-12-21   Check back: 2027-02-01
- Decision, pass: schedule a Monday scheduled task that runs `scripts/weekly-scorecard.mjs` and drafts the week's file automatically, so the review is only reading and deciding.
- Decision, fail: cut the review to monthly and delete `scripts/weekly-scorecard.mjs`, `scripts/weekly-scorecard-lib.mjs` and its test, keeping `scorecard-queries.sql` as reference. Between 3 and 4 of 6 weeks: extend once by 4 weeks, then apply the same rule.
- Tracking added: none. It reads existing PostHog events. Events from sibling tests (`daily_prompt_shown`, `daily_prompt_click`, `pro_interest_view`, `pro_interest_click`) appear on the scorecard after E2 and E4 deploy.
- Safari and storage note: the scorecard return numbers (first-round D1 and within 7 days) are floors, because Safari clears storage after about 7 days idle. They are always printed beside the iOS share and a non-Safari rate, and only compared with our own earlier reads.
- Result:

<!-- E5 ends -->

<!-- E6 starts -->
### E6. Tap to place
- Status: planned
- Principle served: 2 (retention), and 1 indirectly. Players on small screens grab or drop the wrong piece. A round that feels clumsy on a phone is one fewer round played.
- What already existed: tap to place shipped long before this entry. A tap on a palette piece selects it (`aria-pressed`, accent ring), a tap on a square places it, a tap on an occupied square with another piece selected replaces it through the same `put` rule as a drop, the selection stays for the next square, and a second tap on the piece deselects it. A touch drag already rode its ghost above the finger and outlined the square under the ghost. So this entry cannot test "tap versus no tap": there is no baseline without tap.
- What this changes: (1) the touch drag ghost rides 1.15 square heights above the finger instead of 0.75 (about 47px instead of 31px on a 375px phone, where squares are 41px), so the finger covers neither the piece nor its target; mouse drag is unchanged. (2) The /game palette rows are 44px tall instead of 40px (`--controls-h` 84px to 92px). The board does not shrink on 375x812 or 375x667, where it is width-bound. (3) Placement is measured for the first time: how each piece reached the board, and whether a round used tap at all.
- Hypothesis: If the dragged piece clears the finger and the palette targets are 44px tall, then mobile mean accuracy on 4 to 6 piece rounds moves from 60.3% to 61.5% or more, closing most of the 1.7-point gap to desktop, because fewer pieces land on the wrong square or come from the wrong palette button.
- Metric and source: PostHog `round_complete`, `$device_type` Mobile versus Desktop, `piece_count` 4 to 6, mean `accuracy` pooled over the three counts, China and Singapore-iOS-Safari excluded. Medians are no use here: at 4 to 6 pieces accuracy moves in 17 to 25 point steps, so the median sat at exactly 75, 60 and 50 on both devices. Baseline, 28 days to 2026-12-18:

  | Pieces | Mobile rounds | Mobile mean | Desktop rounds | Desktop mean |
  | --- | --- | --- | --- | --- |
  | 4 | 893 | 65.8 | 1,074 | 69.4 |
  | 5 | 849 | 62.8 | 839 | 62.9 |
  | 6 | 1,105 | 53.8 | 1,216 | 54.8 |
  | Pooled | 2,847 | 60.3 | 3,129 | 62.0 |

  Guardrail, same source: mobile `round_complete` per `round_start` is 4,058 / 4,430 = 91.6% (desktop 89.7%); people finishing over people starting is 375 / 438 = 85.6%. Mobile players already finish more often than desktop players, so completion is not where the problem shows; it is watched only so the change cannot hurt it.
  Diagnostic, new: `piece_place` split by `method` on `device` touch (share of tap placements), and `tap_to_place_select` per mobile `round_start` (share of rounds that used tap). No baseline exists; the first two weeks set it.
- Pass: pooled mobile mean >= 61.5 and the desktop gap <= 0.8 points, with mobile completion >= 90.5%.   Fail: pooled mobile mean <= 59.5 or mobile completion < 89.5%.   Minimum sample: 2,500 mobile 4 to 6 piece rounds in the window (about 25 days at today's rate). Between the lines is not a pass: extend once by the same length. The standard error of the pooled mean is about 0.5 points, so a pass needs a move of more than two of them; anything smaller is noise.
- Live from: deploy date, fill in   Check back: early read 14 days after deploy (direction and the tap share only, decides nothing), decision 28 days after deploy.
- Decision, pass: make tap the taught way on phones. A first-time mobile player (no round on this device) sees the palette's first piece preselected, or a one-line hint under the palette, in all 24 locales, as its own entry. Then build the two-step tray (pick a colour, then a piece, with bigger buttons) as a separate entry if `piece_place` still shows most mobile placements as drags.
- Decision, fail: set `TOUCH_LIFT` in `src/components/round/usePieceDrag.tsx` back to 0.75 and `--controls-h` in `src/components/game/game-lab.css` back to 84px. Flip `TAP_TO_PLACE_ENABLED` in `src/components/round/tapToPlace.ts` to false only if `piece_place` shows tap under 10% of touch placements, since a tap path almost nobody uses is clutter; with it off, a tap on a palette piece no longer selects it, and keyboard selection still works. Tap predates the baseline, so a fail on accuracy is not by itself evidence against tap.
- Tracking added: `piece_place` {`method`: `tap` | `drag`, `device`: `touch` | `pointer`} on each piece that reaches the board, and `tap_to_place_select` {`device`} at most once per round. Both go through `trackEvent` to GA4 and PostHog and carry no piece or square. Documented in `docs/analytics.md`. `round_complete` is unchanged.
- Safari and storage note: none of these metrics needs a return visit, so Safari clearing `localStorage` does not bias them. `$device_type` comes from the user agent, not from storage. The only effect is that one person counts as several anonymous devices, which does not matter for per-round means.
- Not built: the two-step tray (colour first, then piece). It is the follow-up named under the pass decision.
- Result: filled in on the check-back date.

<!-- E6 ends -->
