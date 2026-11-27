# NOTES — Wattle Run

## Done
- Read RULES.txt (task, gate, dossier, judge) and the starter; quoted the makefun anchor.
- Copied from the starter only: serve.ts, vendor/makefun-game.ts, LICENSE (unchanged).
- main.ts: written by the agent (own code) to copy game/ + screenshots/ and write dossier.json
  with buildDossier (same caps as the scorer). No longer the kit's starter byte-for-byte.
- Wrote the whole game under game/ (own art/audio/names), one file per job:
  config, random, input, turkey, farmer, hazards, pickups, camera, art, hud, screens, audio,
  world, state, shots, main, plus index.html.
- Three stages with parallax (Farmyard, Barn & Orchard, Farm Kitchen) + Escape gate, 1,100 m.
- Farmer Hollis state machine: chase (with a periodic surge and rubber-band) / lose / search (?)
  / spot (!) / corner (net lunge).
- Hazards: oven glow->blast with heat shimmer, thrown knife glint->throw with a motion trail,
  rolling apples, puddles, steam.
- Pickups: corn (25 pts), golden acorns (dash), pie disguise (3 s).
- HUD: score, distance + progress bar, 3 feather lives, dash meter, stage name, Hollis gap meter,
  a stage banner when each stage starts, and a "SPOTTED!" flash.
- Screens: title (name in its own panel band, comic Tom-and-Hollis foreground, controls strip at the
  bottom), pause (P), caught ("Roasted!"), escaped ("Free bird!") at the woods gate at dusk with a
  stats card (score, distance, time, corn, close calls, stars, best run) and Restart; best runs in
  localStorage with try/catch.
- Audio: WebAudio gobble/sting/whoosh/sizzle/hit/pickup/win/lose + title tune; M mutes.
- Input: jump and dash presses are queued, so a tap between frames is never dropped, and the key
  that starts a run never also jumps.
- Screenshot mode ?shot=run|farmyard|title|end&seed=1 plays the real rules forward and poses the
  beat, then sets window.__ready.
- tools/shots.mjs: Playwright (absolute path) + /usr/bin/chromium, tiny static server, 4 JPEGs
  1280x720 each < 256 KiB (quality stepped down by code, sizes printed), plus the smoke test.

## True outputs (last run)
- 1-run.jpg 145676 B, 2-farmyard.jpg 97065 B, 3-title.jpg 120961 B, 4-end.jpg 107362 B
  (all < 262144 B).
- Smoke: title loads true; after Start screen=play; Space jump y 486 -> 366 (jumps 1); held Right 3 s
  moved x 160 -> ~685 and distance 5.3 -> ~22.8 m; console errors 0.
- `MAKEFUN_OUTPUT_DIR=... node main.ts` writes game/, screenshots/, dossier.json; dossier ~0.73 MB
  (< 1.5 MB).

## Next
- (none blocking) Core game, farmer, hazards, both end screens, screenshots and hand-in all work;
  main.ts is now agent-authored.