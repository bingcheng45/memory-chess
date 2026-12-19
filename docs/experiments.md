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
















<!-- E5 ends -->
