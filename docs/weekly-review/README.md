# Weekly review

One scorecard, one 30 minute meeting on Monday, one funnel step to improve, one written decision. Tests are scored every Monday and decided only on their own end dates. This folder is the system and its log. The experiments themselves live in `docs/experiments.md`.

## Purpose

The scorecard exists so every decision serves one of the three principles in `docs/experiments.md`:

1. More users. Clean visitors and where they start.
2. Retention. Do first-round players come back, and does the daily board help.
3. Conversion and monetization. Support, affiliate and Pro interest clicks.

It serves none of them directly. It makes the other work measurable, and it is cut if it stops doing that (kill rule in E5).

## The 8 numbers

Counted by `distinct_id`, no person profiles, from the last full Monday to Sunday week. PostHog excludes host other than thememorychess.com, China, and Singapore on iOS Mobile Safari.

| # | Number | Source | Query key |
| --- | --- | --- | --- |
| 1 | Clean weekly visitors | PostHog `$pageview` | `clean_visitors` |
| 2 | First-visit funnel: visited, started a round, finished, 2+ rounds | PostHog `$pageview`, `round_start`, `round_complete` | `first_visit_funnel` |
| 3 | First-round cohort: day-1 and within-7-day return, iOS share, non-Safari rate | PostHog `round_complete` | `first_round_return` |
| 4 | Daily-board devices and their return, plus prompt shown and clicked | PostHog `round_start` source `daily`, `daily_prompt_*` | `daily_board`, `daily_prompt` |
| 5 | Blindfold devices | PostHog `round_start` with `round_mode = blindfold` | `blindfold` |
| 6 | `support_view` and `support_click` | PostHog | `support` |
| 7 | `affiliate_click` | PostHog | `affiliate` |
| 8 | `pro_interest_view` and `pro_interest_click` | PostHog | `pro_interest` |

Numbers 4 (prompt part) and 8 show 0 until E2 and E4 deploy.

Typed by hand each week, no connector reads them: Ko-fi tips, Amazon orders, Search Console clicks, CTR and impressions, and AI-assistant sessions from GA4 (Explore, session source matching chatgpt, perplexity, gemini, claude, copilot).

## Run it

All queries are in `scorecard-queries.sql`, with the 2026-12-19 baseline beside each.

- `POSTHOG_PERSONAL_API_KEY=... node scripts/weekly-scorecard.mjs` prints a markdown table for the last full week. With no key it prints setup steps. The key is read from the environment only and is never committed.
- No key: paste a query into PostHog's SQL editor and replace `{{start}}` and `{{end}}`.

## Monday agenda, 30 minutes

| Minutes | Step |
| --- | --- |
| 0 to 5 | Copy `template.md` to `YYYY-MM-DD.md`. Run the script, paste the table. Type the manual lines. |
| 5 to 10 | Read the table against last week. Mark each number up, flat or down. Do not explain yet. |
| 10 to 15 | Guardrails and end dates: check each live test's guardrail number. Only a test whose end date is this week gets its pass or fail read against `docs/experiments.md`. Every other test is scored, not judged. |
| 15 to 22 | Pick the single funnel step to improve this week (visited to started, started to finished, finished to 2+, 2+ to return). Name the number it should move, and check the launch calendar so no live test already moves it. |
| 22 to 27 | Write the decision: what we do next, what we expect, the end date. A weekly decision never calls a test before its end date. If it is a new experiment, add the entry first. |
| 27 to 30 | Kill list. A test whose end date passed with a fail, an unclear result that needs upkeep, or a guardrail breach goes in "what we killed", and the switch is flipped. |

## Rules

1. One funnel step to improve per week. A second idea waits for next Monday.
2. Every week ends with a written decision in that week's file. "No change" needs a reason.
3. Every experiment has an end date, 2 to 4 weeks after launch (E1: 6 weeks). Decisions are made on that date only; an earlier read may only stop a guardrail breach or a bug. On the end date we apply the rule, we do not argue it. See Rules in `docs/experiments.md`.
4. Return numbers are floors. Safari clears storage after about 7 days idle. Always read them beside the iOS share and the non-Safari rate, and compare only against our own earlier reads.
5. A number with fewer events than its entry's minimum sample is "not enough data", not a result.

## Tracking gaps

Owner steps are marked OWNER. Nothing here is implemented yet.

- [ ] OWNER: register GA4 custom dimensions (Admin, Data display, Custom definitions, Event scope): `placement`, `store`, `item`, `surface`, `rounds_played`, `days_since_first_round`, `board_type`. `docs/analytics-return-visits.md` has the first three steps. GA4 fills a dimension only from its registration day.
- [ ] Split `lab_panel_action`. The result card's "next round" button is recorded as lab activity: 6,354 of 6,363 events since 21 Nov are `panel = resultCard, action = next_round`. Rename it (it duplicates `round_start` source `result_next`) or drop it, so the real lab events (`lab_section_view`, `lab_export`) are visible.
- [ ] Visit number. Rounds played is known, visits are not, so we cannot tell a second visit from a third round.
- [ ] A "probably human" flag. Bot filters today are host, country, and one browser and OS pair. A property set after the first pointer or key event would replace them.
- [ ] `leaderboard_view` event. The leaderboard has no view event, so we cannot see who looks at it.
- [ ] Daily-board opened: `round_start` with source `daily` covers it. No new event.
- [ ] Qualitative signal (survey or session replay). It needs a privacy text change in 23 languages, so it is a later decision, not part of this plan.

## Files

- `scorecard-queries.sql`: the queries and baselines.
- `template.md`: copy for each week.
- `2026-12-21.md`: first entry, filled with baselines.
