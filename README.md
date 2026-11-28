# Gobble Run - The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kicki2k/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kicki2k/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)


A turkey escape game for the make.fun **turkey-run-game-01** bounty: a
side-scrolling runner where the player is the turkey, the farmer is right
behind and never tires, and dinner is at six.

## Play

Open `game/index.html` in a desktop browser (or serve the folder:
`node serve.ts`, then http://localhost:8901). No build step, no libraries,
no network - plain static files and ES modules.

- **Space / Up / click** - jump the ovens and hay bales
- **Down** - duck under the hanging carving knives (hold it mid-jump to drop fast)
- **Corn** - grab cobs to keep your legs and your lead (+gap, +50 points)
- **The chase** - the farmer closes the gap every second; tripping on an
  obstacle costs a feather and a chunk of gap. Lose all 3 feathers or let
  the gap reach zero and you are caught. Reach **1,000 m** and you escape.

HUD: distance and score, an escape-progress bar, feathers left, and the
farmer-gap meter (red when he is close). Sound effects are synthesized
with WebAudio - no audio files.

## Screenshots

`screenshots/` holds the maker's four captures (title, mid-chase, caught,
escaped), taken from the game's deterministic staging scenes:
`game/index.html?shot=start|play|end|win&seed=1` renders one scene and
sets `window.__shotReady`.

## Layout

- `game/index.html` - page shell
- `game/src/main.js` - game states, physics, collisions, HUD, end screens
- `game/src/world.js` - spawning, parallax farm backdrop, item drawing
- `game/src/sprites.js` - the turkey, farmer, oven, hay bale, knife and corn, all drawn in code
- `game/src/config.js`, `input.js`, `audio.js`, `random.js` - tuning, controls, WebAudio effects, seeded random
- `main.ts` - the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit's vendored
  `buildDossier` (`vendor/makefun-game.ts`, unchanged)

Run it outside the grader's container with:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
