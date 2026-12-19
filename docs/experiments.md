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
















<!-- E2 ends -->

<!-- E3 starts -->
















<!-- E3 ends -->

<!-- E4 starts -->
















<!-- E4 ends -->

<!-- E5 starts -->
















<!-- E5 ends -->
