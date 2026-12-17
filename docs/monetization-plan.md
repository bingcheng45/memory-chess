# Monetization plan: first $1 a month, then grow

Written 2026-12-17. Goal: the first $1 a month from The Memory Chess, then a repeatable way to grow it. Every estimate below is a guess from small numbers, marked as such. Nothing here is a forecast to plan spending around.

## What the data says

GA4 (property 483086308), 28 days to 2026-12-16:

| Fact | Number | What it means for money |
| --- | --- | --- |
| Users / sessions | about 1,900 / 2,700 | Small. Ads would earn cents. |
| Players (started a round) | 840, about 10 rounds each (8,929 rounds) | The real audience. They are engaged. |
| Organic search sessions | 1,600 (60%), 270 s average | Search is the one growth engine. |
| Direct sessions | 956, only 290 engaged | Mostly shallow or automated. |
| Top countries by users | US 347, China 253, Singapore 161, India 151, UK 71, Germany 69 | China and part of Singapore look automated or the owner (4 events a session). Real, reachable audience: roughly US 350, UK 70, DE 70, plus BR, ID, IN. |
| Device | 68% desktop, 32% mobile | Desktop players can click out to a shop or tip page without losing the game. |
| Best landing pages from search | `/` 504, `/game` 227, chess-visualization-exercises guide 106, `/ru/game` 63, `/blindfold` 60, blindfold-for-beginners guide 36 | The visualization and blindfold cluster is where chess-trainer buyers arrive. |
| Money events so far | `affiliate_click` 3, `affiliate_block_view` 2, `reminder_set` 9, `generate_lead` 6, `score_submit` 110 | Almost nothing sells. 9 people wanted a daily reminder: a small sign of habit. |

Already decided: AdSense is paused after the sixth rejection (2026-12-15). Amazon Associates is live (tag `thememorychess-20`) with $0.45 earned; it needs 3 qualifying sales by about mid-April 2027 to survive its 180-day review. PR 305 adds an empty-by-default tip link and waits on a Ko-fi URL.

## Ranked tests

Effort is in hours of build time, not calendar time. "Works" is what we would see within 2 weeks of it going live.

| # | Test | Needs | Effort | Monthly estimate (guess) | Works if, within 2 weeks |
| --- | --- | --- | --- | --- | --- |
| 1 | Ko-fi tip link (PR 305) | Account: Ko-fi (owner) | 1 h | $2 to $8 | 1 or more tips, and 10 or more `support_click` |
| 2 | Amazon "Books and gear" shelf on the visualization and blindfold guides | Code, content, no new account | 5 h | $0.50 to $4 | 8 or more `affiliate_click`, and at least 1 qualifying order in Associates |
| 3 | Pro waitlist (a fake door) | Code, no new account | 3 h | $0 now; tells us whether a $9 unlock can exist | 20 or more clicks on the waitlist button out of about 700 players |
| 4 | Coach and club page with a classroom sheet | Code, content, existing contact form | 7 h | $0 to $30 (one licence a month) | 2 or more real enquiries from coaches or teachers |
| 5 | CrazyGames submission | Account: CrazyGames developer; a self-hosted build with their SDK | 25 h | $5 to $40 if it passes their test | Accepted into the Basic Launch test and 500 plays in it |
| 6 | Search pages for the visualization and blindfold cluster | Content, light code | 12 h | $0 first, then lifts tests 1 to 4 | New pages indexed and showing impressions by day 14 (clicks take 4 to 8 weeks) |
| 7 | Email capture: the daily board by email | Account: an email service (owner); code | 8 h | $0 directly; builds a list for tests 3 and 4 | 15 or more sign-ups, about 2% of players |
| 8 | Ads: AdSense re-apply or Adsterra | Account | 4 h | Cents | Do not run now (see below) |

### 1. Ko-fi tip link

- **What:** the support link from PR 305: footer, plus a one-line ask for players with 10 or more finished rounds on the result and dashboard screens.
- **Needs:** a Ko-fi account (free plan: 0% platform fee on one-time tips; PayPal or Stripe fees still apply). Check the new-account fee setting, because one third-party source says new creators start at 5% on everything. Then paste the URL into `SUPPORT.url` in `src/lib/support.ts`.
- **Estimate:** 840 players, 0.1% to 0.3% tipping in a month at $3 on average is 1 to 3 tips, so about $2 to $8 before fees. No reliable benchmark exists for free web games; this is a guess.
- **Works:** one tip, and `support_click` events by placement in GA4. If clicks are high and tips are zero, the page copy is the problem; if clicks are zero, placement is.
- **First $1:** the most likely single path.

### 2. Amazon "Books and gear" shelf

- **What:** a small, honest block at the end of the chess-visualization-exercises and blindfold guides: 3 to 4 books on visualization, calculation and blindfold play, plus a tournament clock and a roll-up set, each linking to Amazon with the existing tag. Shown only to readers of those guides, with the required disclosure beside every link.
- **Needs:** code (a new guide block), product picks, and no new account.
- **Why it can hit $1:** one book sale at the usual book commission pays about $1. Amazon also pays on anything else bought in the 24 hours after a click, so relevance matters for click-through, not for what sells.
- **Estimate:** the top guide gets about 175 views a month, the blindfold pair about 150 more; at 2% to 4% click-through that is 6 to 12 clicks a month, so about 0 or 1 sales. Reaching 3 qualifying sales by April is unlikely from this alone.
- **Works:** `affiliate_click` with a new `placement` of `shelf`, against `affiliate_block_view`; and any order in the Associates report.
- **Status:** the build for this item starts next, on its own branch.

### 3. Pro waitlist (fake door)

- **What:** a quiet "Pro is coming" card on the dashboard for returning players: cloud backup across devices, themes, deeper stats, with a "Tell me when it is ready" button. No payment, no promise of a date. It records clicks only.
- **Needs:** code, no account. Collecting emails waits for test 7; the first version only counts clicks.
- **Why:** building Pro costs 20 to 30 hours plus payment set-up. Stripe in Singapore needs ACRA registration, and its S$0.50 fixed fee is about 18% of a $5 sale, so a one-time unlock has to be $9 or more. Counting interest first costs 3 hours.
- **Estimate:** $0 now. If 3% of players click, a $9 unlock might sell to a fraction of those: about $5 to $20 a month later.
- **Works:** 20 or more clicks. Under 5 means do not build Pro.

### 4. Coach and club page

- **What:** a page for coaches and teachers: how to use the daily board and the printable rules with a class, one sample worksheet, and an indicative annual price with "contact us" using the existing form.
- **Needs:** code and content. Invoicing by PayPal by hand until it sells.
- **Price anchor:** ChessKid Gold is about $59 a year, Chessable Pro about $68 to $75 a year, and school seats are quoted by enquiry. A flat $39 to $49 a year per coach is a test price, not a finding.
- **Estimate:** $0 to $30 a month, mostly $0. The audience is wrong-shaped (adult self-trainers), so treat this as a cheap probe.
- **Works:** 2 or more enquiries from real coaches or teachers.

### 5. CrazyGames

- **What:** put a build of the game on CrazyGames, where it can earn ad revenue.
- **Needs:** a developer account, a self-hosted build under 20 MB with their SDK integrated (without the SDK an externally hosted game earns nothing), a trailer, cover art and thumbnails. Their Basic Launch test runs 7 to 21 days or until 500 plays and looks for 10 or more minutes of play and 10% to 15% day-1 retention. Our players average more than 5 minutes a session, so the test is plausible but not certain.
- **Poki** is web-exclusive, which would mean pulling the game from every other web portal; skip it for now.
- **Estimate:** no public per-play figure exists. A rough guess is $5 to $40 a month if accepted, and the work is the largest on this list.
- **Works:** accepted into the test, then 500 plays.

### 6. Search pages for the visualization and blindfold cluster

- **What:** 3 or 4 new, human-written guides in the cluster that already brings buyers: for example visualization drills with a board, blindfold chess training plan, and a comparison of visualization books. Each links to the game and to the shelf from test 2.
- **Why:** search is 60% of sessions. More traffic multiplies tests 1 to 4. The AdSense rules about repeated sentences apply to every new page.
- **Works:** by day 14 only indexing and first impressions in Search Console; clicks need 4 to 8 weeks. Do not judge it earlier.

### 7. Email capture

- **What:** "Get the daily board by email". 9 people used the calendar reminder in 28 days, a small signal.
- **Needs:** an email service account (owner) and code.
- **Works:** 15 sign-ups. Value is later: it is the way to tell the first Pro buyers and coaches.

### 8. Ads (not now)

- **AdSense:** rejected six times, most recently on 2026-12-15 for "low value content". Google publishes no checklist. The community pattern is thin or generic text, little search traffic, and tool pages crawlers cannot read. Revisit when real search traffic is clearly higher (the 2026-12-08 note put the gate at roughly 7,000 real pageviews a month) and the rest of this plan has run for a few weeks.
- **Adsterra:** accepts small sites with no traffic minimum; reported RPM $2 to $8 for US traffic and well under $2 elsewhere. At about 2,700 sessions that is cents, and ad clutter risks the calm look and a future AdSense review. Not recommended.
- **Ezoic and Monumetric:** need 250,000 users and about 10,000 pageviews a month respectively.

## The two-week schedule

| Days | Action |
| --- | --- |
| 1 to 2 | Ko-fi URL lands, PR 305 merges. Shelf (test 2) and Pro waitlist (test 3) ship. |
| 3 to 7 | Write the first search page (test 6). Draft the coach page (test 4). |
| 7 and 14 | Read GA4: `support_click` by placement, `affiliate_click` by `placement`, waitlist clicks. Check Associates orders and Ko-fi. Write the numbers into this file. |
| 14 | Decide: keep what produced a click, drop what produced none, and choose between CrazyGames (test 5) and email (test 7) as the next build. |

## What would change this plan

- Ko-fi or Amazon pays out in week one: double down on that surface and the pages that reach it.
- Waitlist clicks over 20: Pro moves to the top, and the Stripe or merchant-of-record question (ACRA registration in Singapore) becomes the blocker to solve first.
- Search impressions on the new pages rise: test 6 becomes the biggest lever, because every other test scales with traffic.

## Sources for outside facts

CrazyGames developer docs (docs.crazygames.com FAQ and Basic Launch metrics); Poki developer guide (developers.poki.com); Ko-fi fee help pages; Buy Me a Coffee fee page; Stripe Singapore pricing and verification requirements; ChessKid, Chessable and Adsterra published pricing and reviews; Ezoic incubator page. Figures marked as guesses are mine; the research flagged per-play ad earnings and tip conversion as having no reliable public source.
