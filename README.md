# Wattle Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/idrfxvdr/wattle-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/idrfxvdr/wattle-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original 2D side-on turkey escape game drawn entirely on an HTML canvas (no library, no build
step, no network). Tom, a plump bronze turkey with a red wattle, flees Fernbrook Farm the day
before Thanksgiving, chased by Farmer Hollis and dodging the oven and the carving knife across
three stages to the woods gate.

## Play

Serve `game/` with any static server, then open it in desktop Chrome:

```
node serve.ts
```

Then visit http://localhost:8080.

## Controls

- Arrows / WASD — move (A/D or Left/Right), jump (W / Up / Space)
- Space — jump; press again in the air to flap (double jump)
- Shift — dash (spends the dash meter)
- S / Down — hide (in hay bales, behind barrels, under tables, in hay lofts)
- P / Esc — pause
- M — mute
- Mouse — click the buttons; Space / click also starts and restarts

## The run

Three scrolling stages with parallax — Farmyard, Barn & Orchard, Farm Kitchen — then the Escape
gate into the woods. Farmer Hollis chases, loses sight when you hide unseen, searches with a "?",
spots with a "!" and lunges with his net. Dodge oven blasts, thrown carving knives, rolling apples,
slippery puddles and steam. Grab corn for score, golden acorns to refill the dash, and a pie
disguise to fool Hollis for 3 seconds. A hit costs one of three feathers; getting caught ends the
run. Reach the gate for the "Free bird!" screen with stars, or get "Roasted!" and restart. Best
runs are saved in localStorage.

## Layout

- `game/index.html` — the page
- `game/src/` — the game, one file per job: `main` (loop), `state` (screens), `input`, `world`
  (simulation), `random` (seeded layout), `turkey`, `farmer`, `hazards`, `pickups`, `camera`,
  `art` (all drawing), `hud`, `screens`, `audio`, `shots` (screenshot staging), `config`
- `tools/shots.mjs` — Playwright screenshot + smoke-test tool
- `main.ts` — hands the game in (copies `game/` and `screenshots/`, writes `dossier.json`)

## License

MIT — see LICENSE.