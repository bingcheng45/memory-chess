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
















<!-- E3 ends -->

<!-- E4 starts -->
















<!-- E4 ends -->

<!-- E5 starts -->
















<!-- E5 ends -->
