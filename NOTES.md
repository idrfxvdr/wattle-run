# NOTES — Wattle Run

## Done
- Read RULES.txt (task, gate, dossier, judge) and the starter; quoted the makefun anchor.
- Copied from the starter only: serve.ts, vendor/makefun-game.ts, LICENSE (unchanged).
- main.ts: written by the agent (own code) to copy game/ + screenshots/ and write dossier.json
  with buildDossier (same caps as the scorer). No longer the kit's starter byte-for-byte.
- Wrote the whole game under game/ (own art/audio/names), one file per job:
  config, random, input, turkey, farmer, hazards, pickups, camera, art, hud, screens, audio,
  world, state, shots, main, plus index.html.
- Three stages with parallax (Farmyard, Barn & Orchard, Farm Kitchen) + Escape gate.
- Farmer Hollis state machine: chase / lose / search (?) / spot (!) / corner (net lunge).
- Hazards: oven glow->blast, thrown knife glint->throw, rolling apples, puddles, steam.
- Pickups: corn (score), golden acorns (dash), pie disguise (3 s).
- HUD: score, distance + progress bar, 3 feather lives, dash meter, stage name, Hollis gap meter.
- Screens: title (Start / How to play / Best runs), pause (P), caught ("Roasted!"), escaped
  ("Free bird!") with stars + Restart; best runs in localStorage with try/catch.
- Audio: WebAudio gobble/sting/whoosh/sizzle/hit/pickup/win/lose + title tune; M mutes.
- Screenshot mode ?shot=run|farmyard|title|end&seed=1 plays the real rules forward and poses the
  beat, then sets window.__ready.
- tools/shots.mjs: Playwright (absolute path) + /usr/bin/chromium, tiny static server, 4 JPEGs
  1280x720 each < 256 KiB (quality stepped down by code, sizes printed), plus the smoke test.

## True outputs (last run)
- 1-run.jpg ~73 KB, 2-farmyard.jpg ~67 KB, 3-title.jpg ~84 KB, 4-end.jpg ~69 KB (all < 262144 B).
- Smoke: title loads true; after Start screen=play; held Right 3 s moved x 160 -> ~885 and
  distance 4.0 -> ~22 m; Space jump y 486 -> ~374 (jumps 1); console errors 0.
- `MAKEFUN_OUTPUT_DIR=... node main.ts` writes game/, screenshots/, dossier.json; dossier 471098 B
  (< 1.5 MB).

## Next
- (none blocking) Core game, farmer, hazards, both end screens, screenshots and hand-in all work;
  main.ts is now agent-authored.