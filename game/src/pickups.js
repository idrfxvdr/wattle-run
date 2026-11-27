// The good things on the run: corn (score), golden acorns (refill the dash meter) and a pie
// disguise (Hollis ignores Tom for a few seconds). pickups.js scatters them per stage from the
// seeded random and collects the ones Tom touches. One clear job: the collectibles.

import { GROUND_Y } from './config.js';

export const PICK_CORN = 'corn';
export const PICK_ACORN = 'acorn';
export const PICK_PIE = 'pie';

function make(kind, x, y) {
  return { kind, x, y, w: 30, h: 30, taken: false, bob: Math.random() * 6.28 };
}

/** Scatter pickups for a stage across its [start, end) slice. */
export function buildPickups(stageIndex, start, end, rng) {
  const list = [];
  for (let x = start + 260; x < end - 120; x += rng.range(220, 340)) {
    const r = rng();
    if (r < 0.6) list.push(make(PICK_CORN, x, GROUND_Y - 46 - rng.range(0, 60)));
    else if (r < 0.85) list.push(make(PICK_ACORN, x, GROUND_Y - 46 - rng.range(0, 90)));
    else list.push(make(PICK_PIE, x, GROUND_Y - 46));
  }
  return list;
}

/**
 * Advance pickups (bob animation) and collect any Tom overlaps.
 * turkey is { x, y, width, height }. Returns an array of collected kinds this step.
 */
export function updatePickups(pickups, turkey, dt) {
  const got = [];
  for (const p of pickups) {
    if (p.taken) continue;
    p.bob += dt * 3;
    if (p.x < turkey.x + turkey.width && p.x + p.w > turkey.x && p.y < turkey.y + turkey.height && p.y + p.h > turkey.y) {
      p.taken = true;
      got.push(p.kind);
    }
  }
  return got;
}