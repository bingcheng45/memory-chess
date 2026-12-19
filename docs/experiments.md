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
















<!-- E4 ends -->

<!-- E5 starts -->
















<!-- E5 ends -->
