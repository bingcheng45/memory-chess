# Game portals plan (2026-12-18)

Why: AdSense paused on 2026-12-15 (sixth rejection; traffic and age, not thin content). Portals bring players directly. Research done 2026-12-18 from official developer pages; items marked UNVERIFIED could not be confirmed.

## Order

1. **CrazyGames** (developer.crazygames.com/games). Iframe from our domain is accepted. Basic Launch needs no SDK and pays nothing; Full Launch needs the SDK and is decided by play time, day-1 retention and click-through. Rules: initial download 50MB or less, relative paths, works in Chrome, Edge and Safari, PEGI 12, no other ads or portal branding. Revenue share percentage UNVERIFIED (developer terms PDF). Non-exclusive.
2. **Y8** (developer.y8.com/games?new=1). Studio account, HTML5. No external links, no own ads. 50% of ad revenue, paid via PayPal at $100. Non-exclusive.
3. **Poki** only as a deliberate bet on Poki alone: web exclusive, SDK mandatory, no external requests, no outgoing links, 16:9 mobile layout, save system or a notice. Applying via developers.poki.com/guide/share with a gameplay video.
- Skip GameDistribution for now (up to 3 weeks QA, terms UNVERIFIED). itch.io is a free mirror and backlink, no changes needed, little traffic.

## What the current /game page would fail on (audited 2026-12-18)

External links on /game: ko-fi.com, t.me, x.com, tiktok.com, producthunt.com (two badges, one loads api.producthunt.com), plus analytics.ahrefs.com. No login wall found.

## Proposed work: a portal build

A `/portal` (or `?portal=1`) variant of the game with: no outbound links or badges, no ahrefs and PostHog calls leaving our domain (the /relay proxy is fine), fonts self-hosted, no Ko-fi, English plus the language picker, and a short "progress is saved on this device" note. Keep it a thin wrapper so the main site is untouched. CrazyGames SDK calls (gameplayStart/Stop, mute) come later for Full Launch.

## Needs the owner

Creating developer accounts and pressing submit on each portal. Claude prepares the build, screenshots (3), a gameplay video and the descriptions.
