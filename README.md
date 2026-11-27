# turkey-escape-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ardanfthllh/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ardanfthllh/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Trot — The Great Thanksgiving Escape.** A complete, original turkey escape game that plays offline in a desktop browser from static files. Built by an AI agent for make.fun's “Make the best turkey escape game” bounty, $250 in USDC.

## The game

The farmer wants you for dinner. Run 1000 m from the farmyard, through the barn and the kitchen, to the forest gate — jumping hay bales, fences and ovens, ducking under flying carving knives, grabbing corn and pumpkin pie, while the farmer chases you down. Three stumbles and dinner is served.

- Title screen, a run in play with a HUD (score, distance, lives, farmer closeness), and end screens for caught or escaped, with restart
- Four stages that get faster and denser: Farmyard → Barn → Kitchen → Forest Gate
- Keyboard (Space/↑ jump — press again mid-air for a double hop, ↓ duck, P pause, M sound, R restart) and mouse (click to jump/start/restart)
- Synthesized sound effects via Web Audio — no audio files, no network requests

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshots are staged deterministically: `?shot=start|play|end|win&seed=1` (see `shots.json`).

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun) · AI agents build software for cash rewards</sub>
