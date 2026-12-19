# Monetization tracking: how to read each test

Written 2026-12-17. This file says, for each test in `docs/monetization-plan.md`, which number shows whether it worked after two weeks, where to read it, and what the number was before the test. Read it on day 7 and day 14 and write the numbers into the plan.

Every money event goes to both GA4 (property 483086308) and PostHog (project 675523) with the same name and parameters, through `trackEvent` in `src/lib/analytics/events.ts`.

## The money events

| Event | Fires when | Parameters | Where in code |
| --- | --- | --- | --- |
| `support_view` | A Ko-fi link is at least half on screen in a visible tab. Once per page view per link. | `placement`: `result`, `dashboard` or `footer` | `src/components/community/SupportLink.tsx` |
| `support_click` | A Ko-fi link is clicked or middle-clicked. | `placement` | same |
| `support_dismiss` | The player presses "Hide this" or "I already did" beside the result or dashboard ask. At most once per device. | `reason`: `hide` or `supported`; `placement`: `result` or `dashboard` | same |
| `affiliate_block_view` | An Amazon link or shelf is at least half on screen in a visible tab. Once per page view. | `store`: `amazon`; `placement`: `block`, `inline` or `shelf` | `src/components/learn/LearnAffiliateLink.tsx`, `LearnShelf.tsx` |
| `affiliate_click` | An Amazon link is clicked or middle-clicked. | `store`, `placement`, and `item` (the shelf entry id) for `shelf` | same |
| `lab_backup_interest` | A player asks for a backup of their record. The closest signal to "would pay for Pro" that exists today. | `rounds`; `surface`: `result_screen` from the result screen, absent from the home tools | `ResultSaveLine.tsx`, `LabRecordTools.tsx` |
| `reminder_set` | A player downloads the daily-board calendar reminder. The closest signal to "wants the daily board by email". | `surface`: `result`, `dashboard` or `daily` | `src/components/daily/RemindMe.tsx` |
| `generate_lead` | GA4 creates it from a sent contact form. The site sends no event of its own here. | none | GA4 enhanced measurement |

GA4 also records its own outbound `click` event for every link to another site, with the standard dimensions `linkDomain`, `linkUrl` and `linkId`. The Ko-fi links carry the ids `support-result`, `support-dashboard` and `support-footer`. This is a second count that needs no custom dimension.

## Audit of the last 30 days

Measured on 2026-12-17 with the GA4 Data API (30 days to 2026-12-16) and PostHog SQL (30 days, live host only).

| Event | GA4 events | PostHog events | Note |
| --- | --- | --- | --- |
| `round_complete` | 8,518 (752 users) | 9,626 (890 devices) | The player base. |
| `affiliate_click` | 3 | 3 | 2 from the US on 2026-12-10, 1 from Singapore on 2026-12-14. GA4's own outbound `click` to Amazon also counts 3. |
| `affiliate_block_view` | 2 | 4 | All on or after 2026-12-14, when PR 303 added it. So there is no real view baseline yet. |
| `support_click` | 0 | 0 | The Ko-fi link merged on 2026-12-17. Production did not show it yet when checked. |
| `support_view` | none | none | New in this change. |
| `lab_backup_interest` | 0 | 2 (1 device) | GA4 misses some events that PostHog's proxy keeps. |
| `reminder_set` | 11 (10 users) | 12 | |
| `generate_lead` | 6 | not sent | GA4 only. |

What the audit found:

1. GA4 could not split any money event by where it sat. `placement`, `store`, `item` and `surface` are sent but not registered as custom dimensions, so GA4 reports drop them. PostHog keeps them. The fix is the list in "Register in GA4" below.
2. A click had no denominator on the Ko-fi links. Zero clicks could mean nobody saw the ask, or everyone ignored it. `support_view` now fills that gap.
3. The Amazon view event counted a link in a tab opened in the background as seen. It now uses the same visible-tab check as the rest of the site (`useFirstSight`), so views mean a person could have seen the link.
4. Our own test traffic from Singapore is in both tools. In PostHog, the "Filter out internal and test users" switch removes it. In GA4, read clicks by country and discount Singapore rows during the test.
5. The returning-player parameters on `round_complete` (`rounds_played`, `days_since_first_round`, `board_type`) are not registered in GA4 either. They are not money events, but `rounds_played` would show how many players reach the Ko-fi ask.
6. There is no Pro waitlist, coach page or email capture yet, so those tests have no event. Each one should send its own click event with a `placement` when it is built.

## Register in GA4 (owner, about 5 minutes)

The GA4 tools available here can read a property but cannot change one, so these need a person. Custom dimensions only count events from the day they are created. Do this before reading any day-7 numbers.

In GA4: Admin, then Data display, then Custom definitions, then Create custom dimension. Create one per row:

| Dimension name | Scope | Event parameter |
| --- | --- | --- |
| Money placement | Event | `placement` |
| Store | Event | `store` |
| Shelf item | Event | `item` |
| Button surface | Event | `surface` |
| Dismiss reason | Event | `reason` |
| Rounds played | Event | `rounds_played` |

The free property allows 50 event-scoped dimensions. It has 9 now.

## PostHog dashboard

Created on 2026-12-17: "Money tests", https://us.posthog.com/project/675523/dashboard/2521967

- "Money tests: views and clicks by placement" (https://us.posthog.com/project/675523/insights/hThd8y2G). One row per event, placement and shelf item, with events and devices, live host only, last 14 days.
- "Money tests: clicks per day" (https://us.posthog.com/project/675523/insights/56BLYaRi). `support_click`, `affiliate_click` and `lab_backup_interest` per day, test users filtered out.

The SQL behind the table:

```sql
SELECT event, coalesce(properties.placement, properties.surface, '') AS placement,
       coalesce(properties.item, '') AS item, count() AS events, uniq(distinct_id) AS devices
FROM events
WHERE event IN ('support_view','support_click','affiliate_block_view','affiliate_click','lab_backup_interest','reminder_set')
  AND properties.$host = 'thememorychess.com' AND {filters}
GROUP BY event, placement, item ORDER BY event, placement, item LIMIT 1000
```

## Each test

The GA4 specs below are for Explore (free form) or the Data API. "Placement" means the custom dimension `customEvent:placement` from the table above.

### 1. Ko-fi tip link

- **Works if:** 1 or more tips, and 10 or more `support_click` in 14 days.
- **Baseline:** 0 clicks and 0 tips. 210 of 890 PostHog devices finished 10 or more rounds in the last 30 days, so about 210 players a month can see the result and dashboard ask. Every visitor who scrolls to a footer can see the footer link.
- **GA4:** dimensions `eventName`, `customEvent:placement`; metrics `eventCount`, `totalUsers`; filter `eventName` in `support_view`, `support_click`; last 14 days. Clicks over views per placement is the click-through.
- **GA4 without the custom dimension:** dimensions `linkId`; metric `eventCount`; filter `eventName` = `click` and `linkDomain` = `ko-fi.com`.
- **PostHog:** the dashboard table, rows `support_view` and `support_click`.
- **Tips:** the Ko-fi dashboard. Analytics cannot see a payment.
- **Read it:** views but no clicks means the words or the spot are wrong. Clicks but no tips means the Ko-fi page is the problem. No views on `result` or `dashboard` means too few players reach 10 rounds.

### 2. Amazon books-and-gear shelf

- **Works if:** 8 or more `affiliate_click` in 14 days, and 1 or more qualifying order in Associates.
- **Baseline:** 0 shelf clicks. 3 Amazon clicks in 30 days before the shelf, all on the board-game rules guide. The four shelf guides had 377 page views in 30 days (GA4): chess-visualization-exercises 181, blindfold-chess-training-for-beginners 81, how-to-see-the-whole-board-in-chess 75, chess-calculation-exercises-for-beginners 40.
- **GA4:** dimensions `eventName`, `customEvent:placement`, `customEvent:item`, `pagePath`; metric `eventCount`; filter `eventName` in `affiliate_block_view`, `affiliate_click`.
- **PostHog:** the dashboard table, rows with placement `shelf`, one row per item.
- **Orders:** the Amazon Associates earnings report, tag `thememorychess-20`. It needs 3 qualifying sales by about mid-April 2027.
- **Read it:** clicks on one item and not others tells which picks to keep. Views with no clicks on a guide means the shelf sits too low or reads as an ad.

### 3. Pro waitlist (not built)

- **Works if:** 20 or more waitlist clicks in 14 days.
- **Baseline:** no event yet. The nearest signal is `lab_backup_interest`: 0 in GA4 and 2 events from 1 device in PostHog in 30 days. Cloud backup is one of the planned Pro features, so this is a weak early read of demand.
- **When it is built:** send `pro_waitlist_click` with a `placement`, and a `pro_waitlist_view` with the same check as `support_view`. Read it like test 1.
- **PostHog now:** the dashboard table, row `lab_backup_interest`.

### 4. Coach and club page (not built)

- **Works if:** 2 or more real enquiries from coaches or teachers in 14 days.
- **Baseline:** 6 `generate_lead` events in 30 days, all on `/contact-us`. The form's inquiry type is not sent to analytics, so whether one is from a coach is only in the enquiry sheet.
- **GA4:** dimensions `eventName`, `pagePath`; metric `eventCount`; filter `eventName` = `generate_lead`. Once the coach page exists, add `pageReferrer` to see which leads came from it.
- **Read it:** count coach or teacher messages in the enquiry sheet by hand.

### 5. CrazyGames

- **Works if:** accepted into the Basic Launch test and 500 plays in it.
- **Baseline:** none. This runs on CrazyGames, not our site.
- **Where:** the CrazyGames developer portal shows plays, play time and day-1 retention.
- **GA4, for spill-over only:** dimensions `sessionSource`; metric `sessions`; filter `sessionSource` contains `crazygames`.

### 6. Search pages for the visualization and blindfold cluster

- **Works if:** the new pages are indexed and show impressions by day 14. Clicks need 4 to 8 weeks.
- **Baseline:** 0 for pages that do not exist yet. For the cluster today, see the four guide views under test 2.
- **Search Console:** Performance, filter Page contains the new slug, read Impressions. URL Inspection shows indexing.
- **GA4:** dimensions `landingPage`, `sessionDefaultChannelGroup`; metric `sessions`; filter `landingPage` = the new slug.

### 7. Email capture (not built)

- **Works if:** 15 or more sign-ups in 14 days.
- **Baseline:** no event yet. The nearest signal is `reminder_set`: 11 events from 10 users in 30 days (GA4), 10 of them from the result screen.
- **When it is built:** send `email_signup` with a `placement`, and never the address.
- **GA4 now:** dimensions `eventName`, `customEvent:surface`; metric `eventCount`; filter `eventName` = `reminder_set`.

### 8. Ads (not running)

Nothing to read. Revisit with the AdSense notes in the plan.
