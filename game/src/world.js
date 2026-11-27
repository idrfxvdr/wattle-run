// The world: the run's whole mutable state and the one step that advances it. world.js lays out
// the three stages from the seeded generator (fences, hay bales, barrels, lofts, ladders, a
// pitchfork rack, chickens, kitchen counters), then each step moves Tom, Hollis, the hazards and
// the pickups, resolves hits and catches, and raises event flags. One clear job: the simulation.

import {
  EVENT_CAUGHT,
  EVENT_ESCAPED,
  EVENT_HIT,
  EVENT_PICKUP,
  EVENT_SPOTTED,
  EVENT_STAGE,
  GATE_X,
  GROUND_Y,
  PIXELS_PER_METRE,
  STAGES,
} from './config.js';
import { createTurkey, knockbackTurkey, resetTurkey, updateTurkey } from './turkey.js';
import { createFarmer, farmerCaught, resetFarmer, updateFarmer } from './farmer.js';
import { buildHazards, hazardHurts, inPuddle, updateHazards } from './hazards.js';
import { buildPickups, PICK_ACORN, PICK_PIE, updatePickups } from './pickups.js';
import { createCamera, resetCamera, shakeCamera, updateCamera } from './camera.js';

function buildProps(stageIndex, start, end, rng) {
  const props = [];
  const hideSpots = [];
  if (stageIndex === 0) {
    for (let x = start + 120; x < end; x += 240) props.push({ type: 'fence', x, w: 90 });
    for (let x = start + 420; x < end - 200; x += rng.range(420, 620)) {
      props.push({ type: 'haybale', x, w: 90, h: 70 });
      hideSpots.push({ x, w: 90, type: 'hay' });
    }
    for (let x = start + 700; x < end - 200; x += rng.range(500, 760)) {
      props.push({ type: 'barrel', x, w: 44 });
      hideSpots.push({ x, w: 44, type: 'barrel' });
    }
    for (let x = start + 300; x < end - 100; x += rng.range(260, 380)) {
      props.push({ type: 'chicken', x, w: 30, phase: rng.range(0, 6.28) });
    }
    for (let x = start + 200; x < end - 100; x += rng.range(180, 300)) {
      props.push({ type: 'pumpkin', x, w: 44, scale: rng.range(0.7, 1.15) });
    }
    for (let x = start + 640; x < end - 100; x += rng.range(240, 360)) {
      props.push({ type: 'cornstalk', x, w: 40, phase: rng.range(0, 6.28) });
    }
  } else if (stageIndex === 1) {
    for (let x = start + 360; x < end - 200; x += rng.range(520, 720)) {
      props.push({ type: 'haybale', x, w: 90, h: 70 });
      hideSpots.push({ x, w: 90, type: 'hay' });
    }
    for (let x = start + 520; x < end - 200; x += rng.range(640, 820)) {
      props.push({ type: 'ladder', x, w: 50 });
      props.push({ type: 'loft', x: x + 20, w: 180 });
      hideSpots.push({ x: x + 20, w: 180, type: 'loft' });
    }
    for (let x = start + 900; x < end - 200; x += rng.range(700, 900)) {
      props.push({ type: 'pitchfork', x, w: 40 });
      props.push({ type: 'barrel', x: x + 60, w: 44 });
      hideSpots.push({ x: x + 60, w: 44, type: 'barrel' });
    }
  } else {
    for (let x = start + 300; x < end - 200; x += rng.range(420, 560)) {
      props.push({ type: 'counter', x, w: 200 });
    }
    for (let x = start + 520; x < end - 200; x += rng.range(600, 780)) {
      props.push({ type: 'table', x, w: 130 });
      hideSpots.push({ x, w: 130, type: 'table' });
    }
  }
  return { props, hideSpots };
}

export function createWorld(rng) {
  const state = {
    turkey: createTurkey(),
    farmer: createFarmer(),
    camera: createCamera(),
    stage: 0,
    hazards: [],
    pickups: [],
    props: [],
    hideSpots: [],
    lives: 3,
    score: 0,
    corn: 0,
    closeCalls: 0,
    closeCooldown: 0,
    banner: null,
    spotFlash: 0,
    time: 0,
    pieTimer: 0,
    status: 'run',
    gateX: GATE_X,
  };

  function reset() {
    resetTurkey(state.turkey);
    resetFarmer(state.farmer);
    resetCamera(state.camera);
    state.stage = 0;
    state.hazards = [];
    state.pickups = [];
    state.props = [];
    state.hideSpots = [];
    state.lives = 3;
    state.score = 0;
    state.corn = 0;
    state.closeCalls = 0;
    state.closeCooldown = 0;
    state.banner = null;
    state.spotFlash = 0;
    state.time = 0;
    state.pieTimer = 0;
    state.status = 'run';
    // Lay out all three stages up front from the seeded generator.
    const layoutRng = rng;
    for (let i = 0; i < STAGES.length; i += 1) {
      const s = STAGES[i];
      const built = buildProps(i, s.start, s.end, layoutRng);
      state.props.push(...built.props);
      state.hideSpots.push(...built.hideSpots);
      state.hazards.push(...buildHazards(i, s.start, s.end, layoutRng));
      state.pickups.push(...buildPickups(i, s.start, s.end, layoutRng));
    }
    // A fair start: the first stretch of the farmyard is clear, and the run opens with a banner.
    state.hazards = state.hazards.filter((h) => h.x > 1400);
    state.banner = { text: `Stage 1 · ${STAGES[0].name}`, timer: 2.8 };
  }

  /**
   * Advance the world one fixed step.
   * controls: { direction, jump, jumpHeld, dash, dashHeld, hideHeld }
   * isTitle: when true the farmer idles and nothing can end the run (title backdrop).
   * Returns an event bitmask.
   */
  function step(dt, controls, isTitle) {
    let events = 0;
    state.time += dt;
    if (state.banner) {
      state.banner.timer -= dt;
      if (state.banner.timer <= 0) state.banner = null;
    }
    if (state.closeCooldown > 0) state.closeCooldown -= dt;
    if (state.spotFlash > 0) state.spotFlash -= dt;

    const turkey = state.turkey;
    const farmer = state.farmer;

    // Which hide spot is Tom standing in (on the ground)?
    turkey.hideSpot = null;
    if (turkey.onGround) {
      for (const spot of state.hideSpots) {
        if (turkey.x + turkey.width > spot.x && turkey.x < spot.x + spot.w) {
          turkey.hideSpot = spot;
          break;
        }
      }
    }

    const jumped = updateTurkey(turkey, controls, dt);
    if (jumped) events |= 0; // audio handled by main via return value of step wrapper

    // Puddles make Tom slide: nudge him along his facing when standing in one.
    if (!isTitle && inPuddle(state.hazards, turkey) && Math.abs(turkey.vx) < 1) {
      turkey.x += turkey.facing * 40 * dt;
    }

    // Farmer ignores Tom while the pie disguise holds.
    const disguised = state.pieTimer > 0;
    if (disguised) state.pieTimer -= dt;
    const farmerWorld = { turkey: disguised ? { ...turkey, hiding: true } : turkey, gateX: GATE_X };
    const prevFarmerState = farmer.state;
    const spot = updateFarmer(farmer, farmerWorld, dt);
    if (spot.spotted) {
      events |= EVENT_SPOTTED;
      state.spotFlash = 1.2;
    }
    if (prevFarmerState !== farmer.state && farmer.state === 'corner') shakeCamera(state.camera, 0.4);

    if (!isTitle) {
      // Hazards.
      const hurting = updateHazards(state.hazards, turkey, dt);
      if (hurting.size > 0 && turkey.invuln <= 0 && !turkey.hiding) {
        state.lives -= 1;
        knockbackTurkey(turkey, hurting.values().next().value.x);
        shakeCamera(state.camera, 0.6);
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.status = 'caught';
          events |= EVENT_CAUGHT;
        }
      }

      // Pickups.
      const got = updatePickups(state.pickups, turkey, dt);
      for (const kind of got) {
        if (kind === PICK_ACORN) turkey.dashMeter = Math.min(100, turkey.dashMeter + 50);
        else if (kind === PICK_PIE) state.pieTimer = 3;
        else {
          state.score += 25;
          state.corn += 1;
        }
        events |= EVENT_PICKUP;
      }

      // A close call: Hollis breathing down Tom's neck, or a hot hazard just missing him.
      const gap = turkey.x - farmer.x;
      let nearMiss = false;
      for (const h of state.hazards) {
        if (!hazardHurts(h)) continue;
        const dx = Math.abs(h.x + h.w / 2 - (turkey.x + turkey.width / 2));
        if (dx < 120) nearMiss = true;
      }
      if (!turkey.hiding && state.closeCooldown <= 0 && (nearMiss || (gap > 0 && gap < 300))) {
        state.closeCalls += 1;
        state.closeCooldown = 2;
      }

      // Caught by the farmer.
      if (farmerCaught(farmer, turkey) && !disguised) {
        state.status = 'caught';
        events |= EVENT_CAUGHT;
      }

      // Reached the gate.
      if (turkey.x >= GATE_X) {
        state.status = 'escaped';
        events |= EVENT_ESCAPED;
      }
    } else {
      updateHazards(state.hazards, turkey, dt);
      updatePickups(state.pickups, turkey, dt);
    }

    // Stage transitions.
    let newStage = 0;
    for (let i = 0; i < STAGES.length; i += 1) if (turkey.x >= STAGES[i].start) newStage = i;
    if (newStage !== state.stage) {
      state.stage = newStage;
      state.banner = { text: `Stage ${newStage + 1} · ${STAGES[newStage].name}`, timer: 2.8 };
      events |= EVENT_STAGE;
    }

    updateCamera(state.camera, turkey, dt);
    return events;
  }

  reset();
  return { state, reset, step };
}

export function distanceMetres(state) {
  return Math.max(0, Math.floor(state.turkey.x / PIXELS_PER_METRE));
}

export function progress(state) {
  return Math.min(1, state.turkey.x / GATE_X);
}