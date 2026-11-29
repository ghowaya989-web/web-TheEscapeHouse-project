# EscapeVerse – Web Programming Project 2026

A 5-level horror escape-room game built with **HTML, CSS and JavaScript** (no frameworks).
Progress, XP and best times are saved in the browser with `localStorage`.

## Pages

| Page | Files |
|---|---|
| Home | `index.html`, `home.css`, `home.js` |
| Rooms (level select + lock system) | `rooms.html`, `rooms.css`, `rooms.js` |
| Game room (shared by all levels) | `game.html`, `game.css` |
| How to Play | `how-to-play.html`, `pages.css` |
| Achievements | `achievements.html`, `achievements.js`, `pages.css` |
| Shared styles (nav, footer) | `style.css` |

`game.html?level=N` loads the script for that level and blocks levels that are still locked.

## Levels and solutions

| Level | Script | Timer | Puzzles | Exit code |
|---|---|---|---|---|
| 1 Secret Laboratory | `game.js` | 5 min | DNA clue (7), computer 2+2 (4), flasks 6−4 (2) | **742** |
| 2 Haunted Library | `library.js` | 6 min | Books MOON→RAVEN→OWL (3), clock 9:15, cipher RZO → OWL | **9153** |
| 3 Pharaoh's Tomb | `tomb.js` | 7 min | Anubis papyrus, hieroglyph matching (4), stone tiles ☀️👁️🐍🪲 (9), numerals ∩∩\|\|\| = 23 | **4923** |
| 4 Space Station | `space.js` | 8 min | Captain's log, wires RED→3 BLUE→1 GREEN→4 YELLOW→2 (582), Morse SEVEN (7), oxygen tank order | **7582** |
| 5 Final Vault | `vault.js` | 10 min | Case files, archive terminal (enter all 4 previous codes → 7947), laser pattern (1 & 6), Wordle-style keypad | **794716** |

Wrong codes cost time from Level 2 onward, and hints cost XP from Level 2 onward.

## Saved data (localStorage)

- `escapeverseUnlockedLevel` – highest unlocked level
- `escapeverseXP_N` / `escapeverseBestTime_N` – best XP and best time for level N
- `escapeverseCompleted` – set after the Final Vault

Use **Reset Progress** on the Achievements page to start again.

## Hosting

Static site, no build step. Drag the `EscapeVerse` folder into https://app.netlify.com/drop
or push it to a GitHub repo and enable GitHub Pages.
