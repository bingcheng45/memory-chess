# Experiments

Every change that is meant to move a number is written down here first, one entry each, before it ships. An idea that serves none of the three principles does not get an entry and does not get built.

Principles:

1. **More users.** More people arrive and find the game.
2. **Retention.** More people come back and keep playing.
3. **Conversion and monetization.** More visitors act on a support, affiliate or paid offer.

Baselines were read on 2026-12-19 from GA4 (property 483086308), PostHog (project 675523) and Search Console, covering the 28 days to 2026-12-18. PostHog numbers exclude China and Singapore-on-iPhone-Safari traffic.

## Rules

Agreed with the owner on 2026-12-19 after an independent review of E1 to E6.

1. **Counts and an end date.** Pass and fail are written as counts with a date, for example "at least 45 devices open the board by W4". A percentage may follow as a second line, never alone.
2. **Time box.** Every test runs 2 to 4 weeks from its launch week. E1 is the one exception at 6 weeks, because Google takes 2 to 4 weeks to show new titles.
3. **Decide on the end date only.** No pass is called early. A read before the end date may only stop something clearly broken (a guardrail breach or a bug).
4. **Unclear at the end.** Keep it when it costs nothing to run. Remove it when it needs upkeep (an inbox, a service, a list of addresses). No extensions, except the one E5 already had before these rules.
5. **One change per metric.** No two live tests may move the same number at once. A test that would share a number waits for the earlier one to end.
6. **One guardrail.** Every entry names exactly one number that must not fall. Usually it is rounds finished per round started (`round_complete` / `round_start`, PostHog), baseline 91.6% on mobile and 89.7% on desktop. A breach at any read stops the test.
7. **Cadence.** A 30-minute scorecard every Monday (`docs/weekly-review/`). It records numbers and guardrails. Decisions on a test are made only on that test's end date.

### Launch calendar

Weeks count from deploy day, W0. E5 is not on it, since it runs on calendar dates from 2026-12-21.

| Test | Number it moves | Window | Why it can run then |
| --- | --- | --- | --- |
| E1 search titles | Search Console clicks on three guides | W0 to W6 | Clicks are moved by no other test |
| E2 daily prompt | Daily-board opens among shown devices | W0 to W4 | Its own number |
| E6 tap to place | Mobile accuracy, 4 to 6 pieces | W0 to W4 | Its own number |
| E4 early-access email | Signup clicks and signups | W0 to W4, after owner approval | Moves a different number from the others |
| E7 shareable result | Shares, and through them return | W5 to W8 | Moves return, so it waits for E2 to end at W4 |
| E8 email reminder | Return | W9 to W12 | Moves return, so it waits for E7 |
| E3 CrazyGames | Portal plays | Cut for now | See E3 |

## How to read a result

- **Window.** Compare the test window against the 28-day baseline, or against the same weekdays, never against one day.
- **Sample.** A test below its minimum sample on its end date is unclear. Apply rule 4.
- **Safari and returns.** Players are anonymous. The first-round day lives in `localStorage` (`memory-chess-storage`). Safari deletes that after about 7 days without a visit, and a new device or private window is a new player. So every return rate here is a floor, and day-7 is hit hardest. Compare return rates before and after on the same measurement, never against an outside number. For day-7 reads, report the iOS and Safari share next to the number, and use the Chrome and Android only rate as the cleaner read.
- **Bots.** Drop China and Singapore-iOS-Safari traffic from PostHog reads, as in the baselines.
- **Decision rule.** Every entry names what happens on a pass (what we build next) and on a fail (exactly what we hide, remove or shrink). A fail is carried out on the end date, not argued.

## Entry template

```
### E<n>. <name>
- Status: planned | live | passed | failed | unclear | cut
- Principle served: 1 | 2 | 3 | none (say why)
- Hypothesis: If we X, then Y moves from A to B because Z.
- Metric and source: <event or query>, <GA4 | Search Console | PostHog>, baseline today <number>
- Pass: at least <count> by <end week>   Fail: under <count>   Minimum sample: <count>
- Unclear: keep (costs nothing to run) | remove (needs upkeep)
- Guardrail: <one number> not below <value>
- Window: W<a> to W<b> (dates filled in at deploy)
- Decision, pass: <what we do next>
- Decision, fail: <what exactly we hide, remove or shrink>
- Tracking added: <events and properties>
- Safari and storage note: <how it affects this test>
- Result: <filled in on the end date>
```

## Decisions

### D1. Pause new articles
- Principle served: none today. The article pages earn almost no landings (the Magnus Carlsen article had 30 landing sessions and a 7% round-start rate, no other article reached the top landing pages), and with AdSense paused they do not reach principle 3 either.
- Decision, 2026-12-19: no new articles and no new article translations until a Search Console read shows article pages above 100 clicks a month in total, or the owner restarts the program. Existing articles stay live. Changing this needs a new entry here.

### D2. Owner-written pieces from play data are allowed, translations are retired
- Principle served: 3. AdSense has rejected the site six times for low-value content, and the site has no piece written by its owner. The play data is the one thing here that no other site has.
- Decision, 2026-12-25: the owner writes three short pieces from Memory Chess's own play data, published in three different weeks. D1 still pauses every other new article. AI may pull the numbers and draw the charts; the words are the owner's.
- Also decided: the translated guides and articles redirect to English (`docs/adsense-resubmission.md`, "Decided and not to be redone").
- Check before reapplying, in March 2027 at the earliest: three owner-written pieces live, and returning visitors above the baseline for 4 weeks in a row.

<!-- E1 starts -->

### E1. Search titles and descriptions for three guides
- Status: planned. KEEP after the 2026-12-19 review.
- Principle served: 1 (more users). The pages already rank (average positions 9.4, 12.2 and 8.8) and show up 4,284 times in 28 days, but few searchers click. This changes only what the search result says.
- Hypothesis: If we rewrite the English title and meta description of the blindfold, calculation and coordinates guides to match the wording searchers use and to name a concrete outcome, then their combined Search Console click rate moves from 1.9% to 3.0% or more, because the result will read as the answer to the query instead of a generic guide name.
- Metric and source: Search Console, Pages report, clicks divided by impressions for the three URLs combined (query-independent), 28-day window. Baseline 28 days to 2026-12-18:

  | Page (`/learn/...`) | Clicks | Impressions | CTR | Position |
  | --- | --- | --- | --- | --- |
  | `blindfold-chess-training-for-beginners` | 42 | 2,033 | 2.1% | 9.4 |
  | `chess-calculation-exercises-for-beginners` | 25 | 1,154 | 2.2% | 12.2 |
  | `chess-coordinates-practice` | 16 | 1,097 | 1.5% | 8.8 |
  | Combined | 83 | 4,284 | 1.9% | |

- Pass: at least 125 combined clicks in the 28 days ending W6 (baseline 83, so up by half), with each page's average position within 1.5 of its baseline (9.4, 12.2, 8.8). Secondary: combined CTR about 2.9%.   Fail: under 95 combined clicks at a similar position.   Minimum sample: 3,500 combined impressions in the 28 days.
- Unclear (95 to 124 clicks, or under the minimum sample): keep the new titles, since they cost nothing to run.
- Guardrail: no page's average position worse than its baseline by more than 2 places (above 11.4, 14.2 or 10.8). A breach means the rewrite moved ranking, not snippets: revert that page.
- Window: W0 to W6, the one 6-week test (rule 2). Reads at W2 and W4 are direction checks and decide nothing.
- Decision, pass: copy the winning pattern (query wording first, then a concrete count or time in the title, outcome in the description) to the other low-CTR guides, in this order of impressions: `how-to-stop-blundering-in-chess` (2,059 impressions, 3 clicks, 0.1%), `how-to-see-the-whole-board-in-chess` (935, 0.9%), `memory-chess-vs-lichess-coordinate-trainer` (894, 0.4%), `how-many-chess-puzzles-a-day` (641, 0%), `how-to-get-better-at-chess-for-beginners` (623, 0.2%), `how-to-analyze-chess-games-for-beginners` (495, 0%), `how-to-think-in-chess-for-beginners` (406, 1%). Each is its own small metadata change, checked the same way. The rewrites go through the same `searchTitle` and `searchDescription` fields.
- Decision, fail (under 95 clicks at W6): revert the metadata commit. Run `git revert <merge-or-commit-sha>` on the three guide files and `learnMetadata.test.ts` (the commit is titled "feat(seo): rewrite search titles for three guides"), or paste the old strings below back by hand. Do not rewrite the titles a third time on a guess. The remaining low-CTR guides stay as they are and we look at their snippets (rich results, sitelinks) instead.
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
- Scope and caveats: English only. The `searchTitle` and `searchDescription` fields are English-only by design (see `searchTitleOf` in `src/lib/seo/learn/text.ts`). Only the blindfold guide has translations (de, es, fr, pt-BR, ru) and those keep their own titles, because Search Console shows almost no non-English impressions for these three URLs. Position drifts over six weeks and also moves clicks, which is why the pass needs positions within 1.5 of baseline.
- Note, "memory chess game" query (16 clicks, 1,614 impressions, 1.0%): the ranking page is the home page (14 clicks, 1,552 impressions, 0.9%, position 4.1), and `/game` takes 2 clicks from 274 impressions. The home title is not changed here, because the home page brings 728 of the 1,290 clicks. A separate entry is needed before anyone touches it.
- Result: filled in on the end date.

<!-- E1 ends -->

<!-- E2 starts -->
### E2. Daily-board prompt after round 3
- Status: planned. KEEP after the 2026-12-19 review.
- Principle served: 2 (retention). A daily board gives a reason to come back on a schedule, which the game does not offer at the moment a new player is most engaged.
- Hypothesis: If we show one line, "Today's daily board is open", with a Play today's board link on the result screen after a device's third round on its first day (and after any round on a later day while today's board is unplayed, at most once a local day), then at least 15% of devices that see the prompt open the daily board (today about 6.6% of finishers open it unasked), because nothing now tells a new player the board exists at the moment they are most engaged.
- Metric and source: all PostHog, project 675523, China and Singapore-iOS-Safari excluded, test accounts filtered.
  - Primary, uptake: devices with `round_start` where `round_source` = `daily`, divided by devices with a game `round_complete`, same window. Baseline today 61 / 930 = 6.6% (28 days to 2026-12-18).
  - Primary, click-through: devices with `daily_prompt_click` divided by devices with `daily_prompt_shown`. Baseline: none, new event.
  - Secondary, return: first-round cohorts with a `round_complete` 1 to 7 days later. Baseline 9 to 12.5%, about 11%, cohorts of 132 to 237 devices. Read on Chrome and Android only.
  - Context: `daily_come_back_shown` counts the come-back line under a daily result; split `daily_prompt_shown` by `trigger` to see round3 against later_day.
- Primary, restated as the pass metric: devices shown the prompt (`daily_prompt_shown`) that then open the board (a `round_start` with `round_source` `daily` from the same device on or after the shown day, inside the window). About 300 devices are expected to see it in 4 weeks, a guess from 703 devices with 2+ rounds per 28 days.
- Let S be the number of devices shown the prompt by the end of W4 and O the number of those that open the board. Every threshold below uses that same S.
- Pass: O is at least 15% of S (about 45 if S is 300).   Fail: O is under 8% of S (about 24 if S is 300).   Minimum sample: S of at least 200.
- Unclear (O between 8% and 15% of S, or S under 200): keep it, since the prompt costs nothing to run, and do not start E8.
- Guardrail: rounds finished per round started, all devices, not below 89%.
- Window: W0 to W4. Rule 3 applies: a read before W4 can only stop a breach or a bug.
- Causation note: daily-board players returned about 3 times as often as others (31% against 11%). That is most likely self-selection, since engaged players choose the daily board, and it is no proof that the board causes returns. This test measures uptake only. Return is read as context and decides nothing.
- Decision, pass (O at least 15% of S): keep the prompt and build the reminder next, now planned as E8 (email reminder, W9 to W12, owner's OK first), then a streak line on the result screen ("Daily streak: n days") from the existing streak data.
- Decision, fail (O under 8% of S): set `DAILY_PROMPT_ENABLED = false` in `src/lib/daily/dailyPrompt.ts` on the end date (one line; it hides both the prompt and the come-back line), then two weeks later delete `DailyPrompt.tsx`, the `useComeBack` hook in `DailyCard.tsx`, `src/lib/daily/dailyPrompt.ts` and the `dailyPrompt` strings in all 24 `messages/*.json`.
- Tracking added: `daily_prompt_shown` {`trigger`: `round3` | `later_day`, `rounds_played`: `1` | `2-5` | `6+`}, `daily_prompt_click` {`trigger`}, `daily_come_back_shown` {}. No new start event: a daily board start is already `round_start` with `round_source` `daily`, sent when the board's countdown ends, so that is the scorecard's "daily board opened" signal.
- Safari and storage note: uptake and click-through are read inside one session, so Safari clearing storage after about 7 idle days does not bias them, which is why they are the primary metrics. Three things are lost with storage on Safari, and each fails safe or is read around: the round count and first-round day (a wiped device starts again at round 1, so it can see the round3 prompt a second time), the day the prompt was last shown (it can show again the next time), and the day today's board was opened (harmless: a wipe follows about 7 idle days, so today's board cannot have been opened before it). Private windows lose all three at once and behave like a new device. D7 return on iOS Safari is unreliable for this test, because a returning Safari player whose storage was cleared reads as a new device, so D7 is read on Chrome and Android only, with the iOS and Safari share reported next to it.
- Result: to be filled in on the end date.
<!-- E2 ends -->

<!-- E3 starts -->
### E3. Memory Chess on CrazyGames
- Status: CUT FOR NOW, 2026-12-19, after the independent review. Build nothing more for portals and submit nothing new. The merged build script (`npm run build:crazygames`, see docs/plans/crazygames-submission/BUILD.md) stays in place, since it costs nothing. The existing 18 Dec submission is left as it is: the owner decides whether to keep or withdraw it.
- Why cut: CrazyGames pays out only above a 100 EUR minimum; Full Launch requires their own ad SDK inside the game; and portals reward retention we do not have (our day-1 return is about 6 to 7%).
- Revisit when: day-1 return on our own site is at least 15% for 2 consecutive weeks on the Monday scorecard. Until then the pass, fail and decision lines below are history, not a plan.
- Principle served: 1 (more users) and 3 (monetization, through CrazyGames' revenue share), and only if CrazyGames accepts the game. Acceptance odds are unknown: we have no signal from their QA, and a quiet memory puzzle may miss their quality bar. If they reject it, it serves none of the three, and the cost so far is one build script.
- Hypothesis: If we get accepted and live on CrazyGames, then monthly rounds from portal players move from 0 to 5,000 or more a month within 8 weeks, because portals bring people who are looking for a game to play (our own site plays about 11,000 rounds a month today, a guess). Revenue, a guess: 5 to 40 USD a month, and only once the game is in Full Launch, because Basic Launch shows no ads and pays nothing.
- Metric and source: plays, day-1 return and revenue on the CrazyGames developer dashboard, read by the owner. Not in GA4 or PostHog. Baseline today: 0 plays. A CrazyGames play is one game opened, which holds one round or more, so plays are a floor on rounds.
- Pass and fail: replaced by the revisit condition above. The earlier lines (pass at 3,000 plays and 10% day-1 in 4 weeks, fail under 800 plays) are in git history.
- Guardrail: none while cut. On revisit, rounds finished per round started on our own site, not below 89%.
- Window: none while cut. A revisit gets a new 4-week window on the calendar.
- Decision now: stop portal work. Leave `npm run build:crazygames` and its SDK hook in place, since neither costs anything (the site never loads the SDK, and the hook does nothing without it). Remove nothing else.
- Decision on revisit: write a new pass and fail in counts, then consider the second portal (Y8, per docs/plans/game-portals.md) only after a CrazyGames pass.
- Tracking added: none in our analytics. The /portal page loads neither GA4 nor PostHog, and the upload has no server, so it has no /relay to send events through; a `portal` property would never arrive. This is a known gap: we see portal players only through the CrazyGames dashboard. The build does report to CrazyGames' SDK: `loadingStart` once the SDK is ready, `loadingStop` when the game is on screen, `gameplayStart` when a round starts (countdown, study, rebuild) and `gameplayStop` when its score shows. CrazyGames uses these for play time and for the initial download size.
- Safari and storage note: portal players' rating and history live in `localStorage` on CrazyGames' game domain, and CrazyGames counts its own day-1 and day-7 return with its own accounts and tracking. Our first-round-day key plays no part, so the floor rule above does not apply here. Use their dashboard's day-1 and day-7 only, and never compare them with our 6 to 7% day-1 floor.
- Result:

<!-- E3 ends -->

<!-- E4 starts -->
### E4. Early-access email signup for Pro
- Status: planned, rewritten 2026-12-19 after the independent review. The code is built in a sibling PR that owns the code files; this entry is the design.
- History: first written as a click-only fake door ("Memory Chess Pro, not built yet, I'd want this"), with no email, passing at 20 click devices and 5% of viewers. Replaced because a click alone says little about intent.
- Principle served: 3. It also decides whether a paid tier is worth scoping at all.
- What the player sees: one quiet dashboard row for players with 10 or more rounds. It says Pro is not built, that we will email once when it opens, and nothing else: no marketing, no newsletter. Opening it shows one email field. The address is stored for that single email only and deleted on request (the row and the privacy page say how).
- Hypothesis: If we offer an honest early-access signup to heavy players, then at least 3% of viewers open the signup and at least 3 complete it in 28 days, because heavy players already value stats, backup and export (score_submit reaches 27% of returners, the dashboard is viewed by 30% of returners).
- Metric and source: PostHog, distinct devices. Viewers: `pro_interest_view`. Opened the signup: `pro_interest_click`. Completed: the signup-complete event the build PR adds (no address in the event). Baseline today 0, 0 and 0 (the row is not live). Eligible pool: about 225 devices with 10+ rounds per 28 days.
- Pass: at least 6 devices open the signup per 200 viewing devices (3%) AND at least 3 completed signups, by W4.   Fail: under 6 openers per 200 viewers, or under 3 signups, by W4.   Minimum sample: 200 viewing devices.
- Unclear (under 200 viewers by W4): remove it. It needs upkeep, an inbox of addresses that must be kept safe and answered.
- Guardrail: rounds finished per round started, all devices, not below 89%.
- Window: W0 to W4, after the owner approves the deploy. It may run beside E1, E2 and E6 because it moves a different number.
- Decision, pass: write the one-page Pro scope (first paid feature picked from the heaviest-used items: stats depth, sync, ad-free). No payment and no paid product until the owner approves one. The signup list gets its one email only when Pro opens.
- Decision, fail: switch the row off with its one-line flag (today `PRO_INTEREST_ENABLED` in `src/lib/proInterest.ts`; the build PR names the final one), delete every stored address within 7 days, then delete the row and its strings in the next cleanup. Drop the Pro idea until traffic doubles.
- Tracking added: `pro_interest_view { rounds_played: 10-24 | 25-99 | 100+ }` once per browser session when the row is half on screen; `pro_interest_click { rounds_played, surface: dashboard }` when the signup opens; one signup-complete event from the build PR. Documented in docs/analytics.md.
- Safari and storage note: the 10-round gate and the "signed up" state live in `localStorage`. When Safari clears it after about a week idle, a player may see the row again (small over-count of views and opens) and a heavy player may drop below 10 rounds (under-count of viewers). Count distinct anonymous ids, not events. Signups are counted from stored addresses, which storage loss does not touch.
- Honesty rule: the row says Pro is not built, never names a price, and asks for an email only to send one message when it opens. If wording ever implies availability or more email, that is a bug.
- Result: (fill in on the end date)

<!-- E4 ends -->

<!-- E5 starts -->
### E5. Weekly scorecard and Monday review
- Status: planned
- Principle served: none directly. It serves all three by making every other decision measurable, and it is kept only while it does. Honest label: process, not product.
- Hypothesis: If we run a 30 minute Monday review from one scorecard, then dated funnel decisions move from 0 recorded to at least 1 per week for 6 weeks, because the numbers are in one place and the review ends in a written decision.
- Metric and source: count of weeks with a dated decision entry in `docs/weekly-review/` (the repo), plus experiments checked on their check-back date. Baseline today: 0 recorded decisions, 0 weekly files other than the draft `2026-12-21.md`.
- Pass: decisions in at least 5 of 6 weeks, and every experiment checked on its check-back date.   Fail: decisions in fewer than 3 of 6 weeks.   Minimum sample: 6 weeks (weeks of 2026-12-21 to 2027-01-25).
- Live from: 2026-12-21   Check back: 2027-02-01
- Guardrail: no experiment's end date is cut short. A weekly decision may pick the next piece of work or record "no change"; it never calls a test before that test's end date (rules 3 and 7). Any week that does counts as a breach.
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
- Pass: by W4, at least 2,500 mobile 4 to 6 piece rounds with a pooled mobile mean of 61.5 or more and a desktop gap of 0.8 points or less.   Fail: by W4, at least 2,500 such rounds with a pooled mobile mean of 59.5 or less.   Minimum sample: 2,500 mobile 4 to 6 piece rounds (about 25 days at today's rate). The standard error of the pooled mean is about 0.5 points, so a pass needs a move of more than two of them; anything smaller is noise.
- Unclear (between the lines, or under 2,500 rounds by W4): keep the higher lift and taller rows, since they cost nothing to run.
- Guardrail: mobile rounds finished per round started not below 89.5% (baseline 91.6%). A breach at any read is a fail.
- Window: W0 to W4. The W2 read covers direction and the tap share only and decides nothing.
- Decision, pass: make tap the taught way on phones. A first-time mobile player (no round on this device) sees the palette's first piece preselected, or a one-line hint under the palette, in all 24 locales, as its own entry. Then build the two-step tray (pick a colour, then a piece, with bigger buttons) as a separate entry if `piece_place` still shows most mobile placements as drags.
- Decision, fail (mean 59.5 or less, or a guardrail breach): set `TOUCH_LIFT` in `src/components/round/usePieceDrag.tsx` back to 0.75 and `--controls-h` in `src/components/game/game-lab.css` back to 84px. Flip `TAP_TO_PLACE_ENABLED` in `src/components/round/tapToPlace.ts` to false only if `piece_place` shows tap under 10% of touch placements, since a tap path almost nobody uses is clutter; with it off, a tap on a palette piece no longer selects it, and keyboard selection still works. Tap predates the baseline, so a fail on accuracy is not by itself evidence against tap.
- Tracking added: `piece_place` {`method`: `tap` | `drag`, `device`: `touch` | `pointer`} on each piece that reaches the board, and `tap_to_place_select` {`device`} at most once per round. Both go through `trackEvent` to GA4 and PostHog and carry no piece or square. Documented in `docs/analytics.md`. `round_complete` is unchanged.
- Safari and storage note: none of these metrics needs a return visit, so Safari clearing `localStorage` does not bias them. `$device_type` comes from the user agent, not from storage. The only effect is that one person counts as several anonymous devices, which does not matter for per-round means.
- Not built: the two-step tray (colour first, then piece). It is the follow-up named under the pass decision.
- Result: filled in on the end date.

<!-- E6 ends -->

<!-- E7 starts -->
### E7. Shareable daily result
- Status: built, waiting. The owner approved building it on 2026-12-25. It turns itself on with the board of 2027-01-23, the day after E2's last week (`DAILY_SHARE_FROM` in `src/lib/daily/dailyShare.ts`).
- Principle served: 1 (more users, through the shared link) and 2 (retention, since a result worth posting is a reason to play tomorrow's board).
- What it is: the result on /daily, where a daily round ends, shows one coloured square per piece and one more for each extra piece, sorted by outcome, and one button. On a phone it opens the share sheet; elsewhere it copies. The text is the score line with an emoji row and a link to /daily, which always opens the current board, so a link opened a day later shows the next one. The squares fly from the result grid into the row. Straight after a round the grid is behind the header, so they drop a short way instead. Players who asked for less motion see neither.
- Hypothesis: If a daily round ends with a one-tap copyable result and link, then devices sharing a result move from 5 to at least 20 per 28 days, and at least 15 visits arrive through shared links, because a short, spoiler-free line is easy to paste into a chat and the link opens the same board.
- Metric and source: PostHog, distinct devices, W5 to W8. Shares: `result_share` (baseline 10 events, 5 devices per 28 days). Share clicks: a new event when a visit arrives through a shared link (baseline 0).
- Pass: at least 20 devices share and at least 15 share-link visits by W8.   Fail: under 8 sharing devices by W8.   Minimum sample: 150 devices finishing a daily round in the window.
- Unclear (8 to 19 sharing devices, or under 15 visits): keep it, since a copy button costs nothing to run.
- Guardrail: rounds finished per round started, all devices, not below 89%.
- Window: W5 to W8, 2027-01-23 to 2027-02-19. It moves return, so it waits for E2 to end at W4 (rule 5).
- Decision, pass: show the share line after every round, not only daily ones, as its own entry.
- Decision, fail: set `DAILY_SHARE_FROM = null` on the end date (one line; the plain copy button comes back), and in the next cleanup delete `DailyShare.tsx`, `dailyShare.ts`, their uses in `DailyCard.tsx` and `DailyPlayer.tsx`, the `.daily-share-cells` styles, and the privacy sentences on the daily text and `share_link_open` in 24 languages. It added no other strings.
- Tracking added: `result_share` with `board_type: daily` and `method` `native` or `copy_text`; `share_link_open { board_type: daily }` when a visit lands on /daily with `?shared=<date>`. The parameter then leaves the address. No board, score or square in the link beyond the date. The daily panel on the home page still copies its own text, with no link and no event, so its shares are not in E7's count.
- Safari and storage note: shares and share-link visits are counted within one session, so Safari clearing storage does not bias them. Return as a side effect is a floor, as everywhere.
- Result: (fill in on the end date)

<!-- E7 ends -->

<!-- E8 starts -->
### E8. Email reminder for the daily board
- Status: planned, not built. Needs the owner's OK before it is built, and before any new paid product or service. Two prerequisites also need the owner's approval: a privacy text change in all 24 locales, and an email sending service account.
- Principle served: 2 (retention).
- What it is: after a device's second round, an opt-in line asks for an email address to get a daily-board reminder. It says exactly how often (one email a day at most, only on days the player has not played, stop any time with one click), and the address is used for nothing else.
- Hypothesis: If players can ask for a daily email reminder, then reminder signups move from 11 devices per 28 days (the calendar reminder, `reminder_set`, 12 events) to at least 25, and at least 10 of those devices play a daily board within 7 days of signing up, because an email arrives without the player having to remember the site.
- Metric and source: PostHog, distinct devices, W9 to W12. Signups: a new opt-in event. Reminder plays: `round_start` with `round_source` `daily` from devices that signed up. Unsubscribes from the email service, read by hand.
- Pass: at least 25 signups and at least 10 of them playing a daily board within 7 days of signing up, by W12.   Fail: under 10 signups by W12.   Minimum sample: 300 devices shown the opt-in.
- Unclear (10 to 24 signups, or fewer than 10 reminder plays): remove it. It needs upkeep: a list of addresses, a sending service and unsubscribes.
- Guardrail: rounds finished per round started, all devices, not below 89%.
- Window: W9 to W12. It moves return, so it waits for E7 (rule 5).
- Decision, pass: keep it, and add the reminder choice to the dashboard for players past round 2.
- Decision, fail: hide the opt-in with a one-line flag, send no further emails, and delete every stored address within 7 days.
- Tracking to add: `email_reminder_shown { rounds_played }`, `email_reminder_signup { rounds_played }`, and `email_reminder_open` if the service reports opens without a tracking pixel the privacy text does not cover. No address in any event.
- Safari and storage note: the address lives on the server, so a reminder still reaches a player whose Safari storage was cleared. The device that comes back may read as new in PostHog, so reminder plays are matched by a link parameter in the email, not by the anonymous id alone.
- Result: (fill in on the end date)

<!-- E8 ends -->
