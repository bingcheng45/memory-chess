# Search plan: "memory chess game" and "blindfold chess"

Evidence gathered 2026-10-20 from Google Search Console (last 3 months unless noted), Bing Webmaster Tools, and US Google results pages (`gl=us`, `pws=0`).

## What the data shows

| Query (Google, 3 months) | Shown | Clicks | CTR | Position | Page Google picks |
|---|---|---|---|---|---|
| memory chess game | 1,860 | 10 | 0.5% | 7.6 | home page (1,858 of 1,860) |
| chess memory game | 407 | 54 | 13.3% | 3.8 (home page alone 3.0) | home page |
| blindfold chess training | 181 | 9 | 5.0% | 9.6 | blindfold guide |
| blindfold chess | 149 | 4 | 2.7% | 26.7 | blindfold guide |

Same page, same title, two word orders, a 26x gap in click rate. The page is not the cause.

### "memory chess game" means a toy

The US results page for "memory chess game" is a shopping page for the wooden colour-matching toy, sometimes sold as DenkKönig. In order:

1. An Amazon listing for the wooden toy.
2. A video block of "how to play" clips for the toy.
3. Toy Theater, which hosts an online version of the toy.
4. A short-video block.
5. "People also ask" about the toy and dementia.
6. A product carousel of about 8 toys from TikTok Shop, Walmart and others.
7. thememorychess.com, then Friv, Google Play, and a toy shop.

"People also search for" lists price, rules, instructions PDF and Amazon.

Your own Search Console rows confirm that people want the toy's rules:

| Query | Shown |
|---|---|
| how to play memory chess | 24 |
| memory chess как играть (Russian: how to play) | 48 |
| memory chess anleitung (German: instructions) | 24 |
| memory chess nasıl oynanır (Turkish: how is it played) | 34 |

Device and country split for "memory chess game":

- 1,590 of 1,860 impressions are on mobile, at 0.3% CTR.
- India accounts for 735 impressions, with 1 click.

On a phone, organic result 7 sits several screens below the products and videos.

For "chess memory game" the order flips. thememorychess.com is the first result, above Toy Theater and Amazon, and the CTR is 13%.

### "blindfold chess" rewards trainers and references

Google's top results for both queries are interactive trainers, plus Wikipedia, chess.com and forum threads:

- **blindfold chess:** chessinsights.org, Wikipedia, blindfold-chess.online, chess.com variants, reddit, darksquares.net.
- **blindfold chess training:** blindfold-chess.online, a chess.com blog, reddit, chessinsights.org, darksquares.net, chess.stackexchange.

The guide is a written plan. It competes with tools you can play.

## Plan

Each step ends in a check, and each is small enough to ship on its own.

### 1. Retitle the blindfold guide

File: `src/lib/seo/learn/guides/blindfold-chess-training-for-beginners.ts`.

- **title:** from "How to Learn Blindfold Chess: 4-Stage Training" to "Blindfold Chess Training for Beginners: A 4-Stage Plan". This leads with the exact query the page already ranks 9.6 for, and matches the slug.
- **h1:** keep "How to learn blindfold chess…", so the page still covers "learn blindfold chess" (22 shown) and "how to learn blindfold chess" (28 shown).
- **description:** open with "Blindfold chess training". The current one already does.
- **Translations:** none needed. Learn guides are English-only (checked 2026-10-20: the title exists only in the guide file, one test and `scripts/check-seo-served.mjs`).
- **Links:** add links from `chess-visualization-exercises` and `how-to-see-the-whole-board-in-chess`, with "blindfold chess training" as the anchor text.

Check: `scripts/check-seo-served.mjs` passes and the served `<title>` matches. After 4 weeks, "blindfold chess training" in Search Console is at 6 or better. Today it is 9.6.

### 2. A rules page for the Memory Chess board game

A new Learn guide, "How to play Memory Chess (the wooden board game)":

- the toy's rules, setup, dice, scoring and variants,
- a short "two games share the name" note,
- a link to the online trainer for players who want the chess-position version.

It targets the rules intent that the toy shoppers carry, and that your own query rows show. It does not compete with the product carousel.

Check: after 6 weeks, the rules queries listed above land on the new page, and "memory chess game" CTR rises above 0.5%.

### 3. A video for the video slots

Both "memory chess game" results pages give a large block to videos and short videos. Publish a 30 to 60 second clip of a real round on YouTube, using `marketing/memory-chess-flyover.mp4` or a new capture. Link it from the home page with `VideoObject` structured data.

Check: the clip shows up in the video block for "memory chess game" or "chess memory game".

### 4. Decide on a blindfold mode in the game

The top blindfold results are trainers. A blindfold preset would hide the board after the study phase and ask for squares by name. It is the one change likely to move "blindfold chess" from page 3 toward page 1. It is a product decision, not an SEO tweak. Decide after step 1 shows whether the guide alone can climb.

## Not doing

- **Retitling the home page for "memory chess game".** The title already starts with that phrase. The sister query proves the title works. The gap comes from intent and page layout.
- **Chasing "blindfold chess" with the guide alone.** It sits at page 3 behind tools and Wikipedia. Step 1 targets the "training" and "how to" queries, where the guide is already near page 1.
