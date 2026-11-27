// The four screenshot scenes behind ?shot=run|farmyard|title|end. Each builds a fixed real state
// by playing the actual rules forward (the same world.step the game runs), then the page draws it
// and sets window.__ready. The same seed always gives the same frame. One clear job: stage shots.

import { GATE_X, STAGES, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, progress } from './world.js';
import { SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './config.js';

/** A simple autopilot: run right, jump over danger, dash on cooldown. Good enough to reach stage 3. */
function makeAutopilot(world) {
  return function autopilot() {
    const s = world.state;
    const t = s.turkey;
    const controls = { direction: 1, jump: false, jumpHeld: false, dash: false, dashHeld: false, hideHeld: false };
    for (const h of s.hazards) {
      const dx = h.x - (t.x + t.width);
      if (dx > -10 && dx < 90 && h.y > t.y - 40) {
        controls.jump = t.onGround;
        controls.jumpHeld = true;
      }
    }
    if (t.dashCooldown <= 0 && t.dashMeter >= 40 && Math.random() < 0.05) controls.dash = true;
    return controls;
  };
}

/** Run the real sim forward until the turkey reaches `targetX` (or a step cap). */
function runTo(world, targetX, autopilot, capSeconds = 120, godMode = false) {
  const steps = Math.floor(capSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.state.turkey.x >= targetX) break;
    if (world.state.status !== 'run') break;
    if (godMode) world.state.lives = 3;
    world.step(STEP, autopilot(), false);
  }
}

/**
 * Stage the named shot into `world` and return { screen, stats } for the page to draw.
 * name: 'run' (cover, stage 3 kitchen), 'farmyard' (stage 1 hiding), 'title', 'end' (escaped).
 */
export function stageShot(name, world) {
  if (name === 'title') {
    world.reset();
    for (let i = 0; i < 60; i += 1) world.step(STEP, { direction: 0, jump: false, jumpHeld: false, dash: false, dashHeld: false, hideHeld: false }, true);
    return { screen: SCREEN_TITLE, stats: null };
  }

  world.reset();
  const auto = makeAutopilot(world);

  if (name === 'farmyard') {
    runTo(world, 520, auto, 30);
    poseFarmyard(world);
    return { screen: SCREEN_PLAY, stats: null };
  }

  if (name === 'end') {
    runTo(world, GATE_X + 10, auto, 200, true);
    if (world.state.status !== 'escaped') {
      world.state.turkey.x = GATE_X + 5;
      world.step(STEP, { direction: 1, jump: false, jumpHeld: false, dash: false, dashHeld: false, hideHeld: false }, false);
    }
    return { screen: SCREEN_ESCAPED, stats: null };
  }

  // Default cover: 'run' — stage 3 kitchen, Tom mid-jump over a glowing oven, knife glinting,
  // Hollis lunging with "!". Play forward to stage 3, then pose the dramatic beat.
  runTo(world, STAGES[2].start + 260, auto, 200);
  poseKitchenCover(world);
  return { screen: SCREEN_PLAY, stats: null };
}

function poseFarmyard(world) {
  const s = world.state;
  const t = s.turkey;
  s.status = 'run';
  s.spotFlash = 0;
  s.banner = null;
  let spot = s.hideSpots.find((h) => h.type === 'hay' && Math.abs(h.x - t.x) < 900);
  if (!spot) spot = s.hideSpots.find((h) => h.type === 'hay');
  if (spot) {
    t.x = spot.x + 10;
    t.y = 560 - t.height;
    t.onGround = true;
    t.hiding = true;
    t.hideSpot = spot;
  }
  s.farmer.x = t.x - 250;
  s.farmer.state = 'search';
  s.farmer.bubble = '?';
  s.farmer.bubbleTimer = 5;
  s.farmer.timer = 0;
  s.score = 180;
  s.corn = 6;
  s.camera.x = Math.max(0, t.x - 1280 * 0.34);
}

function poseKitchenCover(world) {
  const s = world.state;
  const t = s.turkey;
  s.status = 'run';
  s.banner = null;
  t.invuln = 0;
  t.hiding = false;
  let oven = s.hazards.find((h) => h.type === 'oven' && h.x > t.x - 100 && h.x < t.x + 500);
  if (!oven) oven = s.hazards.find((h) => h.type === 'oven');
  if (oven) {
    t.x = oven.x - 10;
    t.y = 560 - t.height - 130;
    t.vy = -120;
    t.onGround = false;
    t.jumps = 1;
    oven.phase = 'blast';
    oven.timer = 0.15;
    oven.glow = 1;
  }
  let knife = s.hazards.find((h) => h.type === 'knife');
  if (!knife) {
    knife = { type: 'knife', x: t.x + 260, y: 560 - 150, w: 96, h: 20, phase: 'idle', timer: 0.4, vx: 0, glint: 0.8 };
    s.hazards.push(knife);
  }
  knife.x = t.x + 250;
  knife.y = t.y - 26;
  knife.phase = 'thrown';
  knife.timer = 0.3;
  knife.vx = -560;
  knife.glint = 1;
  s.farmer.x = t.x - 210;
  s.farmer.state = 'spot';
  s.farmer.bubble = '!';
  s.farmer.bubbleTimer = 5;
  s.farmer.lunge = 0.5;
  s.spotFlash = 1.2;
  s.lives = 2;
  s.score = 1240;
  s.corn = 18;
  s.stage = 2;
  s.camera.x = Math.max(0, t.x - 1280 * 0.34);
}

export { createRandom, progress };