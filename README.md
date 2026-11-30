# EscapeVerse – Web Programming Project 2026

A 5-level horror escape-room game built with **HTML, CSS and JavaScript** (no frameworks).
Progress, XP and best times are saved in the browser with `localStorage`.

## Features

- Five interactive horror escape rooms.
- Different puzzles and challenges for each level.
- Countdown timer.
- Hint system and XP rewards.
- Level unlocking system.
- Achievements and progress tracking.
- Browser storage using localStorage.

## Technologies Used

- HTML5 – Website structure.
- CSS3 – Styling and animations.
- JavaScript – Game logic and interactivity.
- localStorage – Saving player progress.
- GitHub – Source code management.
- Netlify – Website hosting.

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

## How to Run

1 - Download or clone this repository.

2 - Open index.html in a web browser.

3 - Select a room and start playing.

No installation or additional frameworks are required.

## Hosting

EscapeVerse is hosted on Netlify using a free hosting service. The website is built using HTML, CSS, and JavaScript and can be accessed directly without installation.

Live Website:
https://dancing-raindrop-516bb9.netlify.app/

The source code is available in this GitHub repository.

## Demo Video

A 5-minute demonstration of EscapeVerse, covering the website features, gameplay, and code implementation. Each team member explains their contribution to the project.

**Watch Demo Video:** [https://drive.google.com/file/d/1M9pR4frbmz_rh6_ZMidmKtzXJiOCYimw/view?usp=drivesdk]

## Team Members:
1 - shaikha alketbi

2 - Ghowaia Hassan 

3 - Hanwa Abdullaa

## Academic Information

University of Sharjah

Course: Web Programming

Academic Year: 2026–2027

Project: EscapeVerse
