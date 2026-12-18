# CrazyGames submission pack (Memory Chess)

Prepared 2026-12-18. Nothing here has been submitted. The owner makes the account and presses submit.

Game URL to submit (our own domain, iframed): https://thememorychess.com/portal
(/portal is the link-free build: no outside links, no footer, no share button, no ads, no analytics banner.)

## Files (all in this folder)
| File | Size | CrazyGames slot |
| --- | --- | --- |
| cover-landscape-1920x1080.png | 16:9 | Landscape cover |
| cover-portrait-800x1200.png | 2:3 | Portrait cover |
| cover-square-800x800.png | 1:1 | Square cover |
| crazygames-preview-landscape-1920x1080.mp4 | 16 s, no sound, under 1 MB | Landscape preview video |
| crazygames-preview-portrait-1080x1620.mp4 | 16 s, no sound, under 1 MB | Portrait preview video |

Covers carry the title only (no border, icon or store logo), per their cover rules.
The videos are real play on the live /portal page. The portrait video was recorded at 720x1280 and scaled up, so text is a little soft.

## Title
Memory Chess

## Short description (about 160 characters)
Study a chess position for a few seconds. It vanishes. Rebuild it from memory and see how many pieces you got right.

## Full description
Memory Chess is a free memory game for chess lovers. A position appears on the board for a few seconds. Then the board clears and you rebuild it, piece by piece, from memory.

Pick a difficulty from Easy to Grandmaster, or tune the number of pieces and the study time yourself. After each round you get a score, the time you took, and a review that shows what you got right and what you missed. Rounds take under a minute, so it is easy to play "one more".

You do not need to be good at chess to play. You only need to look, remember and place.

## Instructions
1. Press Start round.
2. Study the position until the timer runs out.
3. Pick a piece from the palette, then tap a square to place it. Tap a placed piece to remove it.
4. Press Submit to see your score, then play the next round.

Controls: mouse, touch or keyboard.

## Tags and genre (suggested)
Puzzle, Memory, Chess, Brain, Board, Casual, Single player

## Technical answers to have ready
- Engine: Next.js (HTML5, no plugins), runs in an iframe from thememorychess.com.
- Initial load: well under 50 MB; reaches gameplay in a few seconds (limit is 20 s).
- Languages: English (the portal build is English only).
- Ads and links: none in /portal.
- Browsers: tested in desktop Chrome and mobile Chrome. Edge and Safari are not tested here.
- Orientation: works in portrait and landscape.
- Age: nothing mature in it.

## What the owner does
1. Make a developer account at https://developer.crazygames.com (needs an email and a password; payout details come later).
2. Create a new game and choose Basic Launch (no SDK needed).
3. Give the game URL above, upload the five files, paste the text above.
4. Press submit. QA review takes about 1 to 3 weeks.

## Open points (unchecked)
- Payment and tax details: their pages did not say what they ask for.
- Whether QA will accept a game that has a leaderboard name box. After a strong round the portal shows a "Claim your spot" button that asks for a name and posts it to our leaderboard. It shows no outside link. If QA objects, hide it in the portal build.
- The game saves nothing on their side. Without the SDK there is no CrazyGames ad or revenue. Full Launch needs their SDK (gameplayStart/Stop, mute, ads), which is separate work.
- The portal's own score submit posts to our server (/api/game-stats), so Sitelock/CSP on their side must allow it; our framing headers already allow https: parents.
