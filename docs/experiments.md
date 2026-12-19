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
















<!-- E1 ends -->

<!-- E2 starts -->
















<!-- E2 ends -->

<!-- E3 starts -->
















<!-- E3 ends -->

<!-- E4 starts -->
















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
