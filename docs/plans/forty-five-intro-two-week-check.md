# Forty-Five Boards intro: two-week check

Checked 2026-11-08 by a scheduled run. Read-only: no code, env var, deployment or setting was changed.

- **After window:** 2026-10-25 to 2026-11-07 (the intro went live 2026-10-25, about 19:40 +08:00).
- **Before window:** 2026-10-11 to 2026-10-24.
- **Sources:** GA4 property 483086308, through the Data API. Search Console (`sc-domain:thememorychess.com`), read in Chrome with the custom date-compare view.
- **Labels:** **[M]** means measured, read straight from GA4 or Search Console. **[I]** means inferred, my reading of the numbers.

## Caveats on the data

- **GA4 time zone.** The property reports in America/Los_Angeles time. Its 2026-10-25 starts at 15:00 +08:00, so the first ~4.7 hours of the after window are from before launch. [M] The effect is small. [I]
- **A spike in the before window.** On 2026-10-16 the home page got 346 landing sessions, against about 35 on a normal day: 225 Direct, 93 Referral. [M] That spike skews every all-channel home-page comparison, so this report leans on the Organic Search figures. [I]
- **A second gate rule on phones.** The rule that shows the phone first screen in place of the intro (`firstScreen`, English, under 768px) was committed on 2026-11-06 (c12ca96e). [M] So for about 12 of the 14 days, English phone visitors also saw the intro. [I]
- **Vercel block.** Vercel blocked the site on 2026-11-04 for fair use, and home sessions that day were 8. [M, from project memory and GA4]

## 1. Intro events (GA4, after window)

| Event | Event count | Users |
|---|---:|---:|
| home_intro_shown | 320 | 319 |
| home_intro_completed | 153 | 147 |
| home_intro_skipped | 115 | 113 |
| home_intro_replayed | 10 | 8 |

[M] The event parameters `beat` and `play` are **not registered** as custom dimensions in this property. The registered event dimensions are accuracy, difficulty, memorize_time, method, network, piece_count, result_view, round_source and source. So I skipped the beat breakdown and could not separate first plays from replays.

Without that split, the rates are completed / shown and skipped / shown, with a range for the up to 10 replays that may be in each count:

| Rate | Calculation | Range if all 10 replays are removed |
|---|---|---|
| Completion | 153 / 320 = **47.8%** [M] | 44.7% to 47.8% [I] |
| Skip | 115 / 320 = **35.9%** [M] | 32.8% to 35.9% [I] |
| Neither | about 16% [I] | Left the page, closed the tab, or the event was lost |

To get the beat breakdown at the next check, register `beat` and `play` as event-scoped custom dimensions in GA4 Admin. They only collect data from the day they are registered.

## 2. Home-page engagement (GA4)

Sessions are those with landing page `/`, the English home page only. Average engagement time is userEngagementDuration divided by sessions. The game-start event is **`round_start`**, which fires when a round begins.

| Metric | Before | After | Change |
|---|---:|---:|---:|
| Sessions, all channels | 786 | 280 | −64% [M] |
| Sessions, all channels, without 2026-10-16 | 440 | 280 | −36% [M] |
| Sessions, Organic Search | 234 | 195 | −17% [M] |
| Engagement rate, all channels | 61.8% | 78.6% | +16.8 pts [M] |
| Engagement rate, Organic Search | 79.9% | 82.6% | +2.7 pts [M] |
| Average engagement time per session, all channels | 99 s | 162 s | +63 s [M] |
| Average engagement time per session, Organic Search | 205 s | 203 s | flat [M] |
| Engagement time on page `/` per session | 17.2 s | 17.2 s | flat [M] |
| Sessions that started a game, all channels | 37.9% (298) | 56.8% (159) | +18.9 pts [M] |
| Sessions that started a game, Organic Search | 69.2% (162) | 68.7% (134) | −0.5 pts [M] |
| Sessions that started a game, Direct | 20.2% (76) | 22.0% (13) | +1.8 pts [M] |

Site-wide context: Organic Search sessions went from 530 to 566 (+7%), and Direct sessions from 1,025 to 397. [M]

## 3. Search (Search Console)

**Home page** (page filter, exact URL `https://thememorychess.com/`):

| Metric | Before | After | Change |
|---|---:|---:|---:|
| Clicks | 307 | 277 | −30 (−10%) [M] |
| Impressions | 3,400 | 3,960 | +16% [M] |
| CTR | 9% | 7% | −2 pts [M] |
| Average position | 4.6 | 4.6 | flat [M] |

**Home page by device:**

| Device | Clicks | Impressions | CTR | Position |
|---|---|---|---|---|
| Mobile | 74 → 51 | 1,653 → 2,100 | 4.5% → 2.4% | 4.9 → 4.9 |
| Desktop | 63 → 66 | 439 → 470 | 14.4% → 14.0% | 3.4 → 3.4 |
| Tablet | 4 → 11 | 48 → 52 | 8.3% → 21.2% | 4.9 → 4.3 |

[M] These rows add up to fewer clicks than the page totals. Search Console leaves anonymized queries out of breakdown tables, so read the device rows for direction only.

**Query "memory chess game"** (query filter, all pages):

| Metric | Before | After | Change |
|---|---:|---:|---:|
| Clicks | 13 | 12 | −1 [M] |
| Impressions | 415 | 698 | +68% [M] |
| CTR | 3.1% | 1.7% | −1.4 pts [M] |
| Average position | 5.7 | 5.8 | +0.1, about flat [M] |

The home page gets almost all of this query: 11 clicks, 698 impressions, position 5.6 → 5.8. [M]

**Manual actions:** "No issues detected". [M]

## Verdict

**Search.** The plan's watch item was a drop in home-page impressions, or in the home page's position for "memory chess game". It did not trigger. [M] Home-page impressions rose 16% and its position held at 4.6. Impressions for "memory chess game" rose 68%, and its position moved only from 5.7 to 5.8. [M]

What did fall is home-page clicks (−10%) and CTR. Nearly all of that is on mobile, where CTR went from 4.5% to 2.4% at an unchanged position. [M] The organic home landing sessions in GA4 fell 17% too, which matches. [M] CTR is decided on the results page, before anyone sees the intro, so the intro is an unlikely direct cause. [I] More likely causes are the larger set of new low-intent impressions, the new social and structured-data images (commits 3139506e and 31000444), or changes on the results page. One indirect path can't be ruled out: Google may build snippets from the rendered page, which now opens on the intro's first frame. [I] A gate change is not called for on this evidence. [I] If you want to test the snippet path anyway, the plan's fix is one rule in the gate table in `src/lib/home/intro/introGate.ts`. I did not make that change.

**Engagement.** There is no sign of harm. Among organic visitors landing on the home page, the share who started a game held at about 69%, and engagement rate rose slightly. [M] The large all-channel gains are mostly the 2026-10-16 Direct spike leaving the comparison, not the intro. [I] About 48% of the people shown the intro watched it to the end and about 36% skipped it. [M] Those figures may include up to 10 replays.

## Next time

- Register `beat` and `play` as custom dimensions so the next check can split first plays from replays and see which beat people skip on.
- Check again around 2026-11-21. That window will be clean of the 2026-10-16 spike, and it will include the phone first screen.
- Watch whether mobile CTR on the home page recovers.
