# Ko-fi conversion plan: turning a good round into a tip

Written 2026-12-18. Goal: more players who had a good time choose to support the game on Ko-fi (https://ko-fi.com/bingcheng45, tips only, goal "A year of hosting", $60). This file is a plan. It changes no app code.

Every claim carries a label:

- **measured**: read from our code, GA4, PostHog, or a source I opened and read.
- **inferred**: a conclusion drawn from measured facts.
- **guess**: a judgement with no data behind it yet.

Read this beside `docs/monetization-plan.md` (test 1) and `docs/monetization-tracking.md` (how to read `support_view` and `support_click`).

## The short version

1. The ask is hard to notice and gives no reason. It is the second half of the Telegram line at the very bottom of the result screen. (measured)
2. Most players who can see it are in their first sitting. 136 of the 210 eligible devices played on one day only. (measured)
3. People give when the thing helped them, when they want it to continue, and when they can see a concrete need. (measured, from a study of open source sponsors; applying it to a chess game is inferred)
4. So the plan is: say one true, concrete thing ($60 keeps the game online for a year), say it at a good moment, make it easy to say no for ever, and make the Ko-fi page finish the job.
5. Be honest about size. About 210 devices a month can see the ask. Even a good tip rate means 1 to 3 tips a month. (guess) The $60 goal is 20 tips of $3. Expect months, not weeks.

## 1. What we know about who gives to small free tools

I looked for evidence on free web games and found none. The closest evidence is about open source sponsors, pay-what-you-want pricing, and Wikipedia banners. Treat all of it as a hint, not a benchmark.

| Finding | Source | Label | What it means here |
| --- | --- | --- | --- |
| Sponsors say why they give: "I benefit from the developer's projects" 85.8%, "to encourage the developer to continue" 78.4%, "to show my recognition" 69.5%. Knowing the developer was only 8.9%. | Zhang et al., CHI 2022, a survey of GitHub sponsors (arXiv 2111.13323, Table 3) | measured by them, read by me | The three strongest reasons are "it helped me", "keep it going" and "thank you". Copy should speak to those, in that order. |
| The top complaint from sponsors: "I cannot assess how urgently a developer needs to be sponsored", 40.1%. | Same paper, Table 8 | measured by them, read by me | A vague "support us" hides the need. A small, concrete goal answers the question. |
| Only 14.1% of maintainers who set up sponsorship got any sponsor. 51.3% of maintainers said it is hard to be discovered for sponsorship. | Same paper | measured by them, read by me | Most asks get nothing. Being seen is the first problem. Ours is at the bottom of a screen. |
| Under pay-what-you-want, some people do not buy at all, because they would feel bad paying less than the "appropriate" price. A clear low price removed that worry. | Gneezy, Gneezy, Riener and Nelson, PNAS 2012 (PMC3358869) | measured by them, read by me | Name the amount. "$3" removes the question "how much is not rude?". |
| In the same paper, people paid more when nobody watched them pay (EUR 5.37 against EUR 4.66). | Same paper, restaurant study | measured by them, read by me | Private giving is fine. We do not need a public wall of names to make people give. |
| On Wikipedia in 2013, highlighting the line "If everyone reading this gave $3, our fundraiser would be over within an hour" lifted donations (1,425 against 1,179). On mobile, starting with "Dear Readers" beat a banner listing costs. | Wikimedia Meta, "Fundraising 2013" | measured by them, read by me | A tiny named amount and a direct, personal voice both worked there. Wikipedia is not us. |
| In Wikimedia Germany tests, changing the number of donors shown had no detectable effect. Framing the number of donors negatively raised donation rates. | Linek and Traxler, "Framing and Social Information Nudges at Wikipedia" (arXiv 2106.11128, abstract) | measured by them, abstract read by me | Donor counts are weak. We have none to show anyway. The negative framing shades into guilt, so we do not use it. |
| Ko-fi says pages with a goal are 2.4 times more likely to get 5 or more tips. | Ko-fi help, "Set your Ko-fi Goal" | not verified. The page returned an error when I opened it. I saw the line only in a search summary. It is Ko-fi's own claim with no method given. | We already have a goal. Keep it and explain it. |
| Viewers who feel they know a streamer give more kinds of support, money included. | Wohn, Freeman and McLaughlin, CHI 2018 | not verified. I saw only the abstract in a search summary. | Supports showing the owner as a real person. Low weight. |
| "About 0.3% of our active userbase donate", average EUR 5.64, said of Lichess. | A Lichess forum post quoting Lichess | not verified. The forum page returned an error. No date. | The only chess number I found. It matches the 0.1% to 0.3% guess in the monetization plan. Do not rely on it. |

What I could not find: any published tip rate for a free browser game, or any test of when in a session to ask for a tip. The timing advice in this plan is inferred from our own funnel, not from research.

## 2. Funnel map today

### Who sees what

| Place | Rule | What the player reads | Source |
| --- | --- | --- | --- |
| Footer, every page | Always | "Support us" among the footer links | measured: `Footer.tsx`, `LabPaperFooter.tsx` |
| Result screen | 10 or more finished rounds on this device | After the action buttons and the leaderboard link, one line: "Share your wins and memory tricks with other players. Join the Telegram group Free to play, built by one person. Support the game" | measured: `GameResult.tsx`, `SupportLink.tsx`, `messages/en.json` |
| Dashboard | 10 or more rounds | Last line of the page, after "More": "Compare notes with other players. Join the Telegram group Free to play, built by one person. Support the game" | measured: `Dashboard.tsx` |
| About page | Never | Nothing about support. It says "Ads through Google AdSense help cover the hosting costs". | measured: `src/lib/pages/about.ts` |
| Changelog, share page, daily page, leaderboard | Never | Nothing | measured |

Three things stand out.

- The ask shares a line with the Telegram invite. A player meets two requests in one sentence, and support is the second. (measured)
- It gives no reason and no amount. "Free to play, built by one person" is true and warm, but it does not say what a tip does. (measured copy; the judgement is inferred)
- It shows on every result after round 10, good round or bad, for ever. There is no way to dismiss it. (measured)

### The numbers

PostHog, project 675523, live host only, 30 days to 2026-12-18. Our own Singapore test traffic is included, so real numbers are a little lower.

| Step | Devices | Label |
| --- | --- | --- |
| Finished 1 or more rounds | 890 | measured |
| Finished 3 or more (sees the Telegram line) | 539 | measured |
| Finished 10 or more (sees the support line) | 210 | measured |
| of those, played on one day only | 136 | measured |
| of those, played on 2 or more days | 74 | measured |
| Finished 25 or more | 67 | measured |
| Finished 50 or more | 30 | measured |
| Finished 100 or more | 16 | measured |
| Played on 5 or more days | 19 | measured |
| Sent a score to the leaderboard (`score_submit`) | 60 devices, 121 events | measured |
| Shared a result (`result_share`) | 5 devices, 10 events | measured |
| Set a daily reminder (`reminder_set`) | about 11 devices, 12 events | measured |
| Clicked a Ko-fi link (`support_click`) | 1 device, 2 events, both in the footer | measured. Likely our own test. (guess) |
| Saw a Ko-fi link (`support_view`) | not recorded yet. The event arrives with PR 309. | measured |
| Tips | 0 | measured, from the brief |

Rounds counted here are from the last 30 days only. The game counts every round stored on the device, so a few older players are eligible who do not show in the 210. (inferred)

Result screens that could carry the line: about 5,500 in 30 days. That is every round after the ninth by the 210 devices. (measured, as an upper bound)

### What the funnel says

- The comment in `support.ts` says a first visit is never asked. The data says otherwise. 136 of 210 eligible devices played on one day. A player who enjoys ten rounds in a row gets the ask in the first sitting. (measured)
- That is not all bad. Ten rounds in one sitting is a person having a good time. But the people most likely to give are the 74 who came back, and above all the 19 who came on 5 or more days. (inferred from the sponsor study: "I benefit" and "keep it going")
- 60 devices sent a score to the leaderboard. That is the largest act of commitment we record, six times the share button. The moment after a score is accepted is a peak, and it carries no ask. (measured counts; the judgement is inferred)
- Expected tips at this size: 210 devices at 0.3% to 1% is 0.6 to 2 tips a month. (guess) Every idea below works on that small base. Growth in returning players matters more than any wording.

### One thing to fix before any new copy

The About page says AdSense helps cover hosting. AdSense is paused after six rejections and has paid nothing. (measured: `docs/monetization-plan.md`) So that sentence is no longer true. (inferred) The AdSense script still loads in `src/app/[locale]/layout.tsx`. (measured) Until the owner removes it, copy must not say "no ads" or "ad-free". The drafts below say "free" and "no account", which are true today.

Also check the hosting claim. The Ko-fi goal says a year of hosting is $60. Confirm the real yearly bill before any on-site copy repeats the number. If hosting costs more, say "toward hosting", not "pays for hosting".

## 3. Ten ranked ideas

Ranked by expected effect for the effort, on this site, at this size. Effort is build hours. "Have" means the event exists on main or in PR 309. Every draft uses only facts we can stand behind.

### 1. Give the ask its own line, with a reason and an amount

- **Lever:** a concrete need, and a named small amount. Answers "how urgent is it?" and "how much is not rude?".
- **Placement:** result screen and dashboard, in the same spots as now, but as its own paragraph under the Telegram line. Not joined to it.
- **Copy A:** "Memory Chess is free and run by one person. $3 on Ko-fi goes toward a year of hosting. [Chip in $3]"
- **Copy B:** "If this game helped your board vision, you can help keep it online. A year of hosting costs $60. [Support on Ko-fi]"
- **Effort:** 2 hours in English. The line exists in 24 locales, so add translation time or ship the new line in English first and keep the old line elsewhere.
- **Risk:** low. A longer line takes more room on a phone. Check the result screen at 375 px.
- **Event:** have `support_view` and `support_click` by `placement`. Need one new parameter, `variant` (`a`, `b`), on both.
- **Recommendation:** do first. It is the cheapest change and fixes the biggest measured problem.

### 2. Ask at a good moment, not after every round

- **Lever:** gratitude at a peak. The player has just seen proof that the game works for them.
- **Placement:** result screen only. Show the line when the round is one of: a new personal best (the screen already knows, `personalBest`), a score just accepted onto the leaderboard, a finished daily board on day 3 or later of a streak. Hide it on every other result. Keep the 10-round floor. Never show it during memorize or rebuild.
- **Copy A, personal best:** "A new best. Glad the practice is paying off. If you want to keep the game going, $3 on Ko-fi helps. [Chip in]"
- **Copy B, score accepted:** "You are on the board. This game is free and run by one person. A small tip keeps it online. [Support on Ko-fi]"
- **Effort:** 4 hours. The signals exist. The work is the gating and tests.
- **Risk:** medium. Fewer views, so fewer clicks in total, even if the click rate rises. It could also sour a proud moment if the words read as a bill. Thanks first, ask second.
- **Event:** have `support_view`, `support_click`. Need a `moment` parameter (`best`, `ranked`, `daily`, `plain`).
- **Recommendation:** do second, as a separate change from idea 1, so we can tell which one moved the number. A rating milestone and a first perfect recall are weaker triggers. A perfect score is common on Easy (518 of 890 devices had one), so it is not a peak. (measured)

### 3. Make the Ko-fi page finish the job

- **Lever:** a real person, a clear use for the money, trust at the point of payment.
- **Placement:** the Ko-fi page. Owner work, no code. The page already has a goal, three suggested amounts and an automatic thank-you. I could not open the page (it blocks automated readers), so check these against what is there.
- **Bio, A:** "I am Bing Cheng. I build Memory Chess on my own. It is free and needs no account. Tips here go toward hosting, so it can stay that way."
- **Bio, B:** "One person, one small chess memory game, free since March 2025. If it helped you see the board better, a coffee keeps it online."
- **Goal text:** "A year of hosting: $60. When it is reached I will say so here and on the changelog."
- **Thank-you message, A:** "Thank you. This goes straight toward keeping Memory Chess online. If you ever want something fixed or added, reply here. I read everything."
- **Thank-you message, B:** "Thank you, truly. You have just paid for part of this year's hosting. Enjoy your next round."
- **First post:** "Why Memory Chess is free". Three short paragraphs: who I am, why the game exists (the About page text is ready), what $60 pays for. No promise of features.
- **Amounts:** keep three. Make the lowest $3 and the default. (inferred from the pay-what-you-want study)
- **Effort:** 1 hour for the owner.
- **Risk:** low. Do not promise perks or a schedule.
- **Event:** none on the page. Read tips in the Ko-fi dashboard. A high click count with no tips points here.
- **Recommendation:** do on day 1, before any on-site test. It cannot confuse the on-site click numbers.

### 4. Tell the money story on the About page

- **Lever:** honesty and reciprocity, for the player who went looking for who is behind this.
- **Placement:** About page, section "Who runs this site". Replace the AdSense sentence. Add one support link with a new placement, `about`.
- **Copy A:** "The game is free and needs no account. Nothing is locked behind a payment. I pay for the hosting myself. If the game has been useful to you, you can chip in on Ko-fi. $60 covers a year."
- **Copy B:** "I have built and run this since March 2025, in my own time. It is free, and it will stay free. If you would like to help with the hosting bill, there is a Ko-fi page. Any amount is kind, and none is expected."
- **Effort:** 3 hours. The About page is translated into 23 locales, so the sentence needs the translation pass too.
- **Risk:** low. "It will stay free" is a promise. Only write it if the owner means it, given the Pro waitlist test in the monetization plan.
- **Event:** have `support_view`, `support_click`. Need `about` added to `SUPPORT_PLACEMENTS`.
- **Recommendation:** do. Fixing the untrue AdSense line is worth it on its own.

### 5. A real way to say no, and a cap

- **Lever:** respect. An ask that can be turned off is easier to trust.
- **Placement:** beside the support line on the result screen and dashboard. Two small text controls: "Hide this" and "I already did". Either one hides the line on this device for good. Separately, show the line at most once a day per device.
- **Copy A:** "[Hide this]" and "[I already did]". After "I already did": "Thank you. You will not see this again."
- **Copy B:** "[Not for me]" and "[I have supported]". After the second: "Thank you for keeping the game online."
- **Effort:** 3 hours. One localStorage flag, read with the same care as the lab record.
- **Risk:** low. Some players will hide it. That is the point.
- **Event:** need `support_dismiss` with `reason` (`hide`, `supported`) and `placement`.
- **Recommendation:** ship before the baseline week and before idea 1 or idea 2, so every later comparison keeps exposure constant. The more visible the ask becomes, the more this matters. We cannot know who tipped, because Ko-fi does not tell the site. So "I already did" is the only honest thank-you path we have.

### 6. A progress line with a date

- **Lever:** a goal you can see moving. A small goal looks reachable.
- **Placement:** inside the support line from idea 1, and on the About page.
- **Copy A (the figures are placeholders):** "Hosting for 2027: $12 of $60 so far (as of 18 Dec)."
- **Copy B (placeholders again):** "4 players have chipped in toward this year's hosting. $48 to go."
- **Effort:** 2 hours. The numbers are constants in `src/lib/support.ts` that the owner updates by hand. Ko-fi offers no simple public feed for the goal. (inferred. I did not find one, and did not search hard.)
- **Risk:** medium. A stale number is a small lie. Always print the date. Do not show the line at $0, where it reads as "nobody cares".
- **Event:** have. Use the `variant` parameter to mark it.
- **Recommendation:** wait for the first two or three tips. Only then is the number true and worth showing. Copy B is social proof, so use it only with the real count.

### 7. Milestone notes

- **Lever:** the game notices the player's effort first. Reciprocity follows from being thanked.
- **Placement:** result screen, once each, at the 25th, 50th and 100th finished round, and on day 7 of a daily streak. One line that replaces the normal support line for that round. 67, 30 and 16 devices reached those round counts in 30 days. (measured)
- **Copy A:** "That was your 100th round. Thank you for playing this much. If you would like to keep the game online, a $3 tip helps. [Chip in]"
- **Copy B:** "Round 50. You have trained with this longer than most. I am one person, and a small tip goes toward hosting. [Support on Ko-fi]"
- **Effort:** 3 hours.
- **Risk:** low. Small audience, so small effect.
- **Event:** have. Use `moment` = `milestone_25`, `milestone_50`, `milestone_100`, `streak_7`.
- **Recommendation:** do after idea 2. It reuses the same gate. Copy B says "longer than most". That is true at 50 rounds: 30 of 890 devices. (measured)

### 8. Say it where release news goes

- **Lever:** the best moment to ask is right after giving something. A release is a gift.
- **Placement:** the last line of each changelog entry, the X post and the Telegram post for that release, and the pinned Telegram message. The changelog is English only, so no translation.
- **Copy A, changelog:** "Memory Chess is free and built by one person. If this release made your practice better, you can chip in toward hosting on Ko-fi."
- **Copy B, X or Telegram:** "Version 2.0.6 is out: [one line of what is new]. The game is free. If you want to help keep it online, the hosting fund is here: ko-fi.com/bingcheng45"
- **Effort:** half an hour per release. Add `changelog` to `SUPPORT_PLACEMENTS` once, 1 hour.
- **Risk:** low. Keep it to one line, after the news. Never lead a post with it.
- **Event:** have for the changelog. For X and Telegram, add `?ref=x` or `?ref=telegram` only if Ko-fi shows it in its dashboard. Otherwise read Ko-fi tips by date against post dates.
- **Recommendation:** do with version 2.0.6. Reach is small today. The changelog banner reaches every returning player, though, and that is the right crowd.

### 9. A thanks page, with consent

- **Lever:** recognition for the giver. Costs nothing.
- **Placement:** a short "Thanks" section at the foot of the About page, or a line in the changelog entry after a tip. First names or chosen names only, and only when the supporter says yes in their Ko-fi message or by reply.
- **Copy A:** "Thank you to the players who have chipped in toward hosting: [names]."
- **Copy B:** "This month's hosting was helped by [name] and [name]. Thank you."
- **Effort:** 2 hours once, then a minute per supporter.
- **Risk:** low if consent is asked every time. Never publish a name or message without a yes. Private giving is fine, and the pay-what-you-want study suggests it may even be better.
- **Event:** none.
- **Recommendation:** start when there is one supporter. A supporter badge on the leaderboard is a bigger build and needs a way to check who paid. Not now.

### 10. Later: weekly recap, the share screen, email

- **Lever:** a look back at a week of practice is a natural moment of thanks.
- **Placement:** none yet. There is no weekly summary and no email list. (measured) The share button was used by 5 devices in 30 days, so an ask there reaches almost nobody. (measured)
- **Copy A, a future weekly recap:** "You played on 5 days this week. Thank you. If you would like to keep the game going, here is the hosting fund. [Ko-fi]"
- **Copy B, a future email footer:** "Memory Chess is free and run by one person. Hosting fund: ko-fi.com/bingcheng45"
- **Effort:** 8 hours or more for a recap. Email waits on test 7 in the monetization plan.
- **Risk:** building a surface for 19 players.
- **Event:** would need `recap_view`.
- **Recommendation:** park. Return when 5-day players pass about 100 a month. (guess)

### How the candidates from the brief map

| Candidate | Verdict | Where |
| --- | --- | --- |
| New personal best | Yes | Idea 2 |
| Finishing the daily board | Yes, from day 3 of a streak | Idea 2 |
| A streak | Yes, day 7 | Idea 7 |
| First perfect recall | No. Too common on Easy to be a peak. | Idea 2 |
| Rating milestone | Not first. Weaker and harder to explain than a best. (guess) | Idea 2 |
| Gratitude against ask framing | Gratitude first, then one plain ask. | Ideas 2 and 7 |
| Owner as a real person, why free, what a tip pays for | Yes | Ideas 1, 3, 4 |
| The $60 goal with a visible progress line | Yes, once it is above zero | Idea 6 |
| Reciprocity ("this took me a year") | Yes, softly, with true dates (live since March 2025) | Idea 4 |
| Social proof | Only real counts, only after tips exist | Ideas 6 and 9 |
| A tiny ask ($3) | Yes | Ideas 1 and 3 |
| A thank-you that does not nag | Yes | Ideas 3 and 5 |
| Never interrupting play | Yes. Result and dashboard only. No modal. | All |
| Frequency cap and permanent dismiss | Yes | Idea 5 |
| Free perks (name on a thanks page, badge) | Thanks page yes. Badge later. | Idea 9 |
| The 100th round | Yes | Idea 7 |
| End-of-week summary, share screen, email | Later | Idea 10 |
| About page story | Yes | Idea 4 |
| Changelog, Telegram and X posts | Yes | Idea 8 |

## 4. A two-week test plan

Traffic is too small for a split test. About 5,500 eligible result screens a month, from about 210 devices, cannot power two arms. (inferred) So change one thing at a time and compare each week with the week before. Read click rate as the early signal. Read tips as the truth. Leave out Singapore rows, which are mostly us.

**Before day 1 (set-up, not a test):**

- PR 309 is live, so `support_view` counts.
- The owner registers the GA4 custom dimension `placement`, as `docs/monetization-tracking.md` describes.
- The owner does idea 3 on the Ko-fi page. It is off-site, so it cannot change on-site click rate.
- Idea 5 (the once-a-day cap, "Hide this" and "I already did") ships first and stays on for both weeks. Then week 1 and week 2 show the ask to the same audience at the same frequency, and only the wording changes.

| Days | The one change | Read | Success signal | Stop rule |
| --- | --- | --- | --- | --- |
| 1 to 7 | None. Baseline of the current line, with the cap and hide controls already on. | `support_view` and `support_click` by placement, devices as well as events. Ko-fi tips. | Not a test. We need the baseline click rate. Expect well under 1% of views. (guess) | None. |
| 8 to 14 | Idea 1 copy A, on its own line. The cap and the hide controls are unchanged from week 1. | Same, plus `support_dismiss`. | Result-screen click rate at least double week 1, and 5 or more clicks from 4 or more devices outside Singapore. A single tip counts as success on its own. | Stop and revert if 2 or more players complain about the ask (feedback form, Telegram, X), or if more than 30% of devices that saw the line press "Hide this", or if rounds per returning device fall by more than 10% against week 1. |

Idea 5 ships before the baseline for two reasons. A more visible ask without an off switch is not something we should run even for a week. And a cap and a dismiss change how many views a device contributes, so adding them in week 2 would change the click rate on their own and hide the effect of the new wording.

**Day 14 decision:**

- Click rate doubled, tips zero: the Ko-fi page is the weak step. Revisit idea 3. Keep the line.
- Click rate flat: wording is not the lever. Move to idea 2 (timing) for the next two weeks.
- Any tip: keep the line, write the number into `docs/monetization-plan.md`, then run idea 2.
- Views near zero on `result`: too few players reach round 10. The lever is return visits, not copy.

**Weeks 3 and 4, if we continue:** idea 2 alone (same copy, shown only at good moments). Success is a click rate per view at least double week 2, with total clicks not lower. If total clicks fall, keep the plain line as a fallback on days with no good moment.

Ideas 4 and 8 can ship at any time. They use different placements (`about`, `changelog`), so they do not muddy the result-screen numbers.

Two weeks will likely end with 0 to 2 tips either way. (guess) That is not failure. It is the size of the audience.

## 5. What not to do

- **No guilt.** Nothing like "97% of players scroll past this". No sad faces. No counting how many rounds the player has had for free.
- **No fake scarcity or urgency.** No countdowns, no "last chance", no "servers shut down on Friday" unless that is literally true.
- **No blocking.** No modal, no interstitial, no delay before the next round, no ask during memorize or rebuild. The next-round button stays the first thing on the result screen.
- **No ask after a bad round.** A player who just scored 20% does not owe anything and will not feel generous. (inferred)
- **No ask before round 10, and none to a first-time visitor on the home page.**
- **No untrue claims.** Not "ad-free" while the AdSense script loads. Not "pays for hosting" if hosting costs more than the goal. Not "it will always be free" unless the owner commits to it.
- **No invented social proof.** No supporter counts, names or quotes until they exist, and no name without consent.
- **No perks we cannot deliver.** No promised features, badges or response times in return for a tip.
- **No nagging thank-you.** Ko-fi's one automatic message is enough. No follow-up asking for more or for a monthly pledge.
- **No tracking of who gave.** Analytics sees a click, never a payment. Keep it that way. Do not send amounts or names to GA4 or PostHog.
- **No ask stacked on another ask.** Keep it off the same line as Telegram, and off the feedback dialog and the leaderboard name dialog.
- **Do not let this distract from growth.** The audience that can see any of this is about 210 devices a month. More returning players will lift tips more than any sentence here.

## Sources

Read in full or in the relevant part:

- Zhang et al. "Who, What, Why and How?", a CHI 2022 study of GitHub Sponsors. https://arxiv.org/abs/2111.13323
- Gneezy, Gneezy, Riener, Nelson. "Pay-what-you-want, identity, and self-signaling in markets", PNAS 2012. https://pmc.ncbi.nlm.nih.gov/articles/PMC3358869
- Wikimedia Meta, "Fundraising 2013". https://meta.wikimedia.org/wiki/Fundraising_2013
- Linek and Traxler. "Framing and Social Information Nudges at Wikipedia" (abstract only). https://arxiv.org/abs/2106.11128

Seen only in search summaries, not verified:

- Ko-fi help, "Set your Ko-fi Goal". https://help.ko-fi.com/hc/en-us/articles/360004392158
- Wohn, Freeman, McLaughlin. "Explaining Viewers' Emotional, Instrumental, and Financial Support Provision for Live Streamers", CHI 2018. https://doi.org/10.1145/3173574.3174048
- Lichess forum thread quoting a 0.3% donor share. https://lichess.org/forum/general-chess-discussion/how-does-lichess-earn-profit-or-does-it-even-earn-profit

Our own data: PostHog project 675523 (SQL over `round_complete`, `support_click`, `score_submit`, `result_share`, `reminder_set`, 30 days to 2026-12-18, live host). Code read on `origin/main` at `a9c398a5`. I did not run the app for this plan. The placements above come from the source files.
