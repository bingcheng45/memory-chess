-- Weekly scorecard queries for PostHog (project 675523), HogQL, read-only.
--
-- Format read by scripts/weekly-scorecard.mjs:
--   -- @query <key>        starts a query block, ends at the next @query or end of file
--   -- @title <text>       label for the scorecard row
--   -- @status live | after-E2 | after-E4
--   {{start}} and {{end}}  replaced with ISO dates, window is start <= timestamp < end
-- Other comment lines are notes and baselines.
--
-- Counting rule: by distinct_id, no person profiles. A device is a distinct_id.
-- Bot exclusions on every query: host thememorychess.com only, no China,
-- no Singapore on iOS Mobile Safari (the owner's headless test runs).
-- Safari note: every return number is a floor. Safari deletes localStorage after
-- about 7 days idle, so a returning iPhone looks like a new device. Read the
-- return rows next to their iOS share.
--
-- Baselines were run on 2026-12-19 through the PostHog connector.
-- 28 days = 2026-11-21 to 2026-12-19 (end exclusive). Week = 2026-12-07 to 2026-12-14.

-- @query clean_visitors
-- @title Clean visitors (devices with a pageview)
-- @status live
-- baseline 28d (run 2026-12-19): 2,089 devices.
SELECT uniq(distinct_id) AS clean_visitors
FROM events
WHERE event = '$pageview'
  AND timestamp >= toDateTime('{{start}}') AND timestamp < toDateTime('{{end}}')
  AND properties.$host = 'thememorychess.com'
  AND coalesce(properties.$geoip_country_code, '') != 'CN'
  AND NOT (properties.$geoip_country_code = 'SG' AND properties.$os = 'iOS' AND properties.$browser = 'Mobile Safari')

-- @query first_visit_funnel
-- @title Funnel: visited, started a round, finished, 2+ rounds
-- @status live
-- baseline 28d: visited 2,089, started 1,083 (52%), finished 945 (45%), 2+ rounds 715 (34%).
-- baseline week 2026-12-07 to 2026-12-14: visited 638, started 321, finished 287, 2+ rounds 226.
-- Devices that played without a pageview in the window still count as visited.
SELECT
  count() AS visited,
  countIf(started > 0) AS started_round,
  countIf(finished > 0) AS finished_round,
  countIf(finished >= 2) AS two_plus_rounds
FROM (
  SELECT
    distinct_id,
    countIf(event = 'round_start') AS started,
    countIf(event = 'round_complete') AS finished
  FROM events
  WHERE event IN ('$pageview', 'round_start', 'round_complete')
    AND timestamp >= toDateTime('{{start}}') AND timestamp < toDateTime('{{end}}')
    AND properties.$host = 'thememorychess.com'
    AND coalesce(properties.$geoip_country_code, '') != 'CN'
    AND NOT (properties.$geoip_country_code = 'SG' AND properties.$os = 'iOS' AND properties.$browser = 'Mobile Safari')
  GROUP BY distinct_id
)

-- @query first_round_return
-- @title First-round cohort: D1 and within-7-day return, iOS share, non-Safari rate
-- @status live
-- Cohort: devices whose round_complete has rounds_played = '1' and
-- days_since_first_round = '0' inside the window. Return: a round_complete on a later
-- local day (D1 = the next day, 7d = any of the next 7 days). Only cohort members old
-- enough to be observed are counted (D1 needs 2 days, 7d needs 8 days).
-- ios_share = share of the cohort on iOS. non_safari = Chrome or Android devices, the
-- cleaner read because Safari clears storage and hides returns.
-- baseline 28d (cohort 2026-11-21 to 2026-12-19): D1 6.0% of 849, within-7-day 10.1% of 632,
-- iOS share 14.2% of the cohort, non-Safari within-7-day 11.2% of 394.
SELECT
  countIf(first_day <= today() - 2) AS d1_cohort,
  round(100 * countIf(first_day <= today() - 2 AND has(days, first_day + 1)) / nullIf(countIf(first_day <= today() - 2), 0), 1) AS d1_pct,
  countIf(first_day <= today() - 8) AS d7_cohort,
  round(100 * countIf(first_day <= today() - 8 AND arrayExists(d -> d > first_day AND d <= first_day + 7, days)) / nullIf(countIf(first_day <= today() - 8), 0), 1) AS d7_pct,
  round(100 * countIf(os = 'iOS') / nullIf(count(), 0), 1) AS ios_share_pct,
  countIf(non_safari AND first_day <= today() - 8) AS d7_cohort_non_safari,
  round(100 * countIf(non_safari AND first_day <= today() - 8 AND arrayExists(d -> d > first_day AND d <= first_day + 7, days)) / nullIf(countIf(non_safari AND first_day <= today() - 8), 0), 1) AS d7_non_safari_pct
FROM (
  SELECT
    distinct_id,
    toDate(minIf(timestamp, properties.rounds_played = '1' AND properties.days_since_first_round = '0')) AS first_day,
    any(properties.$os) AS os,
    (any(properties.$browser) = 'Chrome' OR any(properties.$os) = 'Android') AS non_safari,
    groupUniqArray(toDate(timestamp)) AS days
  FROM events
  WHERE event = 'round_complete'
    AND timestamp >= toDateTime('{{start}}') AND timestamp < toDateTime('{{end}}') + INTERVAL 8 DAY
    AND properties.$host = 'thememorychess.com'
    AND coalesce(properties.$geoip_country_code, '') != 'CN'
    AND NOT (properties.$geoip_country_code = 'SG' AND properties.$os = 'iOS' AND properties.$browser = 'Mobile Safari')
  GROUP BY distinct_id
  HAVING first_day >= toDate('{{start}}') AND first_day < toDate('{{end}}')
)

-- @query daily_board
-- @title Daily board: devices that started it, and share that came back on a later day
-- @status live
-- Return = any round_complete on a later local day than the first daily start.
-- Correlation only, daily-board users are already more engaged.
-- baseline 28d: 61 devices, 16 came back (26.2%).
SELECT
  count() AS daily_devices,
  countIf(returned) AS returned_devices,
  round(100 * countIf(returned) / nullIf(count(), 0), 1) AS returned_pct
FROM (
  SELECT
    distinct_id,
    toDate(minIf(timestamp, event = 'round_start' AND properties.round_source = 'daily')) AS first_daily,
    groupUniqArrayIf(toDate(timestamp), event = 'round_complete') AS days,
    arrayExists(d -> d > first_daily, days) AS returned
  FROM events
  WHERE event IN ('round_start', 'round_complete')
    AND timestamp >= toDateTime('{{start}}') AND timestamp < toDateTime('{{end}}') + INTERVAL 8 DAY
    AND properties.$host = 'thememorychess.com'
    AND coalesce(properties.$geoip_country_code, '') != 'CN'
    AND NOT (properties.$geoip_country_code = 'SG' AND properties.$os = 'iOS' AND properties.$browser = 'Mobile Safari')
  GROUP BY distinct_id
  HAVING first_daily >= toDate('{{start}}') AND first_daily < toDate('{{end}}')
)

-- @query blindfold
-- @title Blindfold devices (round_start with round_mode = blindfold)
-- @status live
-- baseline 28d: 104 devices, 404 starts.
SELECT
  uniq(distinct_id) AS blindfold_devices,
  count() AS blindfold_starts
FROM events
WHERE event = 'round_start'
  AND properties.round_mode = 'blindfold'
  AND timestamp >= toDateTime('{{start}}') AND timestamp < toDateTime('{{end}}')
  AND properties.$host = 'thememorychess.com'
  AND coalesce(properties.$geoip_country_code, '') != 'CN'
  AND NOT (properties.$geoip_country_code = 'SG' AND properties.$os = 'iOS' AND properties.$browser = 'Mobile Safari')

-- @query support
-- @title Support: view and click (events and devices)
-- @status live
-- baseline 28d: support_view 89 events / 20 devices, support_click 2 events / 1 device.
-- support_view only exists since 2026-12-17, so the baseline covers 3 days of views.
SELECT
  countIf(event = 'support_view') AS support_view_events,
  uniqIf(distinct_id, event = 'support_view') AS support_view_devices,
  countIf(event = 'support_click') AS support_click_events,
  uniqIf(distinct_id, event = 'support_click') AS support_click_devices
FROM events
WHERE event IN ('support_view', 'support_click')
  AND timestamp >= toDateTime('{{start}}') AND timestamp < toDateTime('{{end}}')
  AND properties.$host = 'thememorychess.com'
  AND coalesce(properties.$geoip_country_code, '') != 'CN'
  AND NOT (properties.$geoip_country_code = 'SG' AND properties.$os = 'iOS' AND properties.$browser = 'Mobile Safari')

-- @query affiliate
-- @title Affiliate: block view and click
-- @status live
-- baseline 28d: 14 block views, 3 clicks, 3 devices.
SELECT
  countIf(event = 'affiliate_block_view') AS affiliate_block_views,
  countIf(event = 'affiliate_click') AS affiliate_clicks,
  uniqIf(distinct_id, event = 'affiliate_click') AS affiliate_click_devices
FROM events
WHERE event IN ('affiliate_block_view', 'affiliate_click')
  AND timestamp >= toDateTime('{{start}}') AND timestamp < toDateTime('{{end}}')
  AND properties.$host = 'thememorychess.com'
  AND coalesce(properties.$geoip_country_code, '') != 'CN'
  AND NOT (properties.$geoip_country_code = 'SG' AND properties.$os = 'iOS' AND properties.$browser = 'Mobile Safari')

-- @query pro_interest
-- @title Pro interest: view and click (fake door)
-- @status after-E4
-- available after E4 deploy. Event names pro_interest_view and pro_interest_click.
-- Baseline is 0 because the events do not exist yet.
SELECT
  countIf(event = 'pro_interest_view') AS pro_interest_views,
  uniqIf(distinct_id, event = 'pro_interest_view') AS pro_interest_view_devices,
  countIf(event = 'pro_interest_click') AS pro_interest_clicks,
  uniqIf(distinct_id, event = 'pro_interest_click') AS pro_interest_click_devices
FROM events
WHERE event IN ('pro_interest_view', 'pro_interest_click')
  AND timestamp >= toDateTime('{{start}}') AND timestamp < toDateTime('{{end}}')
  AND properties.$host = 'thememorychess.com'
  AND coalesce(properties.$geoip_country_code, '') != 'CN'
  AND NOT (properties.$geoip_country_code = 'SG' AND properties.$os = 'iOS' AND properties.$browser = 'Mobile Safari')

-- @query daily_prompt
-- @title Daily-board prompt: shown and clicked
-- @status after-E2
-- available after E2 deploy. Event names daily_prompt_shown and daily_prompt_click.
-- Baseline is 0 because the events do not exist yet.
SELECT
  countIf(event = 'daily_prompt_shown') AS prompt_shown,
  uniqIf(distinct_id, event = 'daily_prompt_shown') AS prompt_shown_devices,
  countIf(event = 'daily_prompt_click') AS prompt_clicks,
  uniqIf(distinct_id, event = 'daily_prompt_click') AS prompt_click_devices
FROM events
WHERE event IN ('daily_prompt_shown', 'daily_prompt_click')
  AND timestamp >= toDateTime('{{start}}') AND timestamp < toDateTime('{{end}}')
  AND properties.$host = 'thememorychess.com'
  AND coalesce(properties.$geoip_country_code, '') != 'CN'
  AND NOT (properties.$geoip_country_code = 'SG' AND properties.$os = 'iOS' AND properties.$browser = 'Mobile Safari')
