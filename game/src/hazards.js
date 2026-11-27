// The dangers of the run, all in one place. hazards.js builds the per-stage hazard list and
// advances each one's timers: oven doors that glow then blast a heat wave, a carving knife that
// glints then is thrown along the counters, rolling apples, slippery puddles and pots of steam.
// updateHazards returns the set of hazards currently hurting Tom. One clear job: the dangers.

import { GROUND_Y } from './config.js';

export const HAZ_OVEN = 'oven';
export const HAZ_KNIFE = 'knife';
export const HAZ_APPLE = 'apple';
export const HAZ_PUDDLE = 'puddle';
export const HAZ_STEAM = 'steam';

function makeOven(x) {
  return { type: HAZ_OVEN, x, y: GROUND_Y - 120, w: 120, h: 120, phase: 'idle', timer: 0, glow: 0 };
}
function makeKnife(x) {
  return { type: HAZ_KNIFE, x, y: GROUND_Y - 150, w: 96, h: 20, phase: 'idle', timer: 0, vx: 0, glint: 0 };
}
function makeApple(x) {
  return { type: HAZ_APPLE, x, y: GROUND_Y - 34, w: 34, h: 34, phase: 'roll', timer: 0, vx: 0, spin: 0 };
}
function makePuddle(x) {
  return { type: HAZ_PUDDLE, x, y: GROUND_Y - 12, w: 130, h: 12, phase: 'still', timer: 0 };
}
function makeSteam(x) {
  return { type: HAZ_STEAM, x, y: GROUND_Y - 90, w: 60, h: 90, phase: 'idle', timer: 0, puff: 0 };
}

/**
 * Build the hazards for a stage index (0 farmyard, 1 barn, 2 kitchen) from the seeded random,
 * spread across that stage's [start, end) slice of the world.
 */
export function buildHazards(stageIndex, start, end, rng) {
  const list = [];
  if (stageIndex === 0) {
    for (let x = start + 500; x < end - 200; x += rng.range(360, 520)) {
      list.push(makePuddle(x));
      if (rng() < 0.5) list.push(makeApple(x + 180));
    }
  } else if (stageIndex === 1) {
    for (let x = start + 420; x < end - 200; x += rng.range(340, 480)) {
      list.push(makeApple(x));
      if (rng() < 0.6) list.push(makeSteam(x + 200));
    }
  } else {
    for (let x = start + 360; x < end - 200; x += rng.range(300, 420)) {
      list.push(rng() < 0.5 ? makeOven(x) : makeKnife(x));
      if (rng() < 0.5) list.push(makeSteam(x + 170));
    }
  }
  return list;
}

/**
 * Advance every hazard and return a Set of the ones whose hitbox currently overlaps Tom.
 * turkey is { x, y, width, height, hiding, invuln }.
 */
export function updateHazards(hazards, turkey, dt) {
  const hurting = new Set();
  for (const h of hazards) {
    h.timer += dt;
    switch (h.type) {
      case HAZ_OVEN:
        updateOven(h, dt);
        break;
      case HAZ_KNIFE:
        updateKnife(h, dt);
        break;
      case HAZ_APPLE:
        updateApple(h, dt);
        break;
      case HAZ_STEAM:
        updateSteam(h, dt);
        break;
      default:
        break;
    }
    if (!turkey.hiding && turkey.invuln <= 0 && overlaps(h, turkey) && hazardHurts(h)) {
      hurting.add(h);
    }
  }
  return hurting;
}

function updateOven(h, dt) {
  // idle -> glow (warning) -> blast (heat wave) -> idle
  if (h.phase === 'idle' && h.timer > 1.4) {
    h.phase = 'glow';
    h.timer = 0;
  } else if (h.phase === 'glow') {
    h.glow = Math.min(1, h.timer / 0.8);
    if (h.timer > 0.8) {
      h.phase = 'blast';
      h.timer = 0;
    }
  } else if (h.phase === 'blast') {
    h.glow = 1;
    if (h.timer > 0.5) {
      h.phase = 'idle';
      h.timer = 0;
      h.glow = 0;
    }
  }
}

function updateKnife(h, dt) {
  // idle (glint warning) -> thrown (flies left along the counter) -> idle
  if (h.phase === 'idle') {
    h.glint = Math.min(1, h.timer / 0.6);
    if (h.timer > 1.0) {
      h.phase = 'thrown';
      h.timer = 0;
      h.vx = -560;
    }
  } else if (h.phase === 'thrown') {
    h.x += h.vx * dt;
    if (h.timer > 1.4) {
      h.phase = 'idle';
      h.timer = 0;
      h.glint = 0;
    }
  }
}

function updateApple(h, dt) {
  h.x -= 150 * dt;
  h.spin += dt * 8;
}

function updateSteam(h, dt) {
  if (h.phase === 'idle' && h.timer > 1.2) {
    h.phase = 'puff';
    h.timer = 0;
  } else if (h.phase === 'puff') {
    h.puff = Math.min(1, h.timer / 0.5);
    if (h.timer > 0.7) {
      h.phase = 'idle';
      h.timer = 0;
      h.puff = 0;
    }
  }
}

export function hazardHurts(h) {
  if (h.type === HAZ_OVEN) return h.phase === 'blast';
  if (h.type === HAZ_KNIFE) return h.phase === 'thrown';
  if (h.type === HAZ_APPLE) return true;
  if (h.type === HAZ_STEAM) return h.phase === 'puff' && h.puff > 0.4;
  return false; // puddles only make Tom slip, handled in world.step
}

function overlaps(h, t) {
  return h.x < t.x + t.width && h.x + h.w > t.x && h.y < t.y + t.height && h.y + h.h > t.y;
}

/** True when Tom is standing in a puddle (used to make him slide). */
export function inPuddle(hazards, turkey) {
  for (const h of hazards) {
    if (h.type === HAZ_PUDDLE && turkey.x + turkey.width > h.x && turkey.x < h.x + h.w && turkey.onGround) return true;
  }
  return false;
}