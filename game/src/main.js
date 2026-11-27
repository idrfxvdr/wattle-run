// Boot and the one loop. main.js reads input every frame, advances the world in fixed 1/60 s steps,
// and paints background, props, hazards, the turkey, the farmer, the HUD and the current screen.
// ?seed=N fixes the layout; ?shot=run|farmyard|title|end (with &seed=N) stages a screenshot and
// sets window.__ready instead of running the loop. One clear job: the loop and the draw pass.

import { STEP, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY } from './config.js';
import { createRandom } from './random.js';
import { createWorld, distanceMetres } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createStateMachine, SCREEN_BEST, SCREEN_HOWTO } from './state.js';
import { stageShot } from './shots.js';
import {
  drawBackground,
  drawFarmer,
  drawGate,
  drawGround,
  drawHazard,
  drawPickup,
  drawProp,
  drawTurkey,
} from './art.js';
import { drawHud } from './hud.js';
import { drawBestRuns, drawCaught, drawEscaped, drawHowTo, drawPause, drawTitle } from './screens.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
world.state.__seed = seed;
window.__state = world.state;

let accumulator = 0;
let drawnLine = '';
let stateMachine = null;
let audio = null;
let inputRef = null;

function announce(message) {
  status.textContent = message;
}

/* ------------------------------------------------------------------ drawing */

function sx(worldX, camX) {
  return worldX - camX;
}

function drawScene(screen) {
  const ctx = canvas.getContext('2d');
  const s = world.state;
  const camX = s.camera.x;
  ctx.save();
  if (s.camera.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 12 * s.camera.shake, (Math.random() - 0.5) * 12 * s.camera.shake);
  }

  drawBackground(ctx, s.stage, camX, s.time);
  drawGround(ctx, s.stage, camX);

  let actorsDrawn = false;
  function drawActors() {
    if (screen !== 'title') {
      drawTurkey(ctx, s.turkey, sx(s.turkey.x, camX), s.turkey.y, s.time);
      drawFarmer(ctx, s.farmer, sx(s.farmer.x, camX), 560 - s.farmer.height, s.time);
    }
    actorsDrawn = true;
  }

  for (const p of s.props) {
    const px = sx(p.x, camX);
    if (px < -260 || px > 1280 + 260) continue;
    if (s.turkey.hiding && s.turkey.hideSpot && p.x === s.turkey.hideSpot.x && p.type === s.turkey.hideSpot.type) {
      drawActors();
      drawProp(ctx, p, px);
    } else {
      drawProp(ctx, p, px);
    }
  }
  drawGate(ctx, sx(s.gateX, camX));

  for (const p of s.pickups) {
    if (p.taken) continue;
    const px = sx(p.x, camX);
    if (px < -60 || px > 1280 + 60) continue;
    drawPickup(ctx, p, px, s.time);
  }
  for (const h of s.hazards) {
    const px = sx(h.x, camX);
    if (px < -200 || px > 1280 + 200) continue;
    drawHazard(ctx, h, px);
  }

  if (!actorsDrawn) drawActors();

  ctx.restore();

  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, s);

  if (screen === 'title') drawTitle(ctx, stateMachine ? stateMachine.best : null);
  else if (screen === SCREEN_HOWTO) drawHowTo(ctx);
  else if (screen === SCREEN_BEST) drawBestRuns(ctx, readRunsSafe());
  else if (screen === SCREEN_PAUSED) drawPause(ctx);
  else if (screen === SCREEN_CAUGHT) drawCaught(ctx, endStats(), drawnLine);
  else if (screen === SCREEN_ESCAPED) drawEscaped(ctx, endStats(), drawnLine);
}

function endStats() {
  const s = world.state;
  return {
    score: s.score,
    metres: distanceMetres(s),
    stage: s.stage + 1,
    time: Math.round(s.time),
    corn: s.corn,
    closeCalls: s.closeCalls,
    stars: s.status === 'escaped' ? (s.time < 115 ? 3 : s.time < 145 ? 2 : 1) : 0,
    best: (stateMachine && stateMachine.best) || { score: s.score },
  };
}

function readRunsSafe() {
  try {
    return JSON.parse(window.localStorage.getItem('wattle-run-best-v1') ?? '[]');
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ shot mode */

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    drawScene(scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__ready = true;
  }
  requestAnimationFrame(paint);
}

/* ------------------------------------------------------------------ game mode */

function startRun() {
  world.reset();
  accumulator = 0;
  drawnLine = '';
  // The key that started the run must not also jump or dash on the first play frame.
  if (inputRef) {
    inputRef.takeJump();
    inputRef.takeDash();
  }
  announce('Run started. 3 feathers.');
}

function finishRun(status) {
  const stats = endStats();
  const rec = stateMachine.finish(status, stats);
  drawnLine = rec.isBest ? 'A new best run!' : 'Best ' + (stateMachine.best ? stateMachine.best.score : stats.score);
  if (status === 'escaped') audio.win();
  else audio.lose();
  announce(status === 'escaped' ? 'Free bird! Escaped.' : 'Roasted! Caught.');
}

function handleEvents(events) {
  if (events & (1 << 0)) audio.hit();
  if (events & (1 << 3)) audio.sting();
  if (events & (1 << 5)) audio.pickup();
  if (events & (1 << 1)) finishRun('caught');
  if (events & (1 << 2)) finishRun('escaped');
}

function runGame() {
  const input = createInput(canvas);
  inputRef = input;
  audio = createAudio();
  stateMachine = createStateMachine();
  let last = performance.now();
  // One-shot presses wait here until a simulation step can consume them, so a jump is never
  // dropped on a frame that is shorter than the fixed step.
  let pendingJump = false;
  let pendingDash = false;

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    const actions = input.takeActions();
    const res = stateMachine.handleActions(actions, audio);
    if (res.muted !== undefined) announce(res.muted ? 'Muted.' : 'Sound on.');
    if (res.started) startRun();

    const screen = stateMachine.screen;
    window.__screen = screen;

    if (screen === SCREEN_PLAY) {
      const jumpHeld = input.jumpHeld();
      const dashHeld = input.dashHeld();
      const jumpEdge = input.takeJump();
      const dashEdge = input.takeDash();
      if (jumpEdge) {
        pendingJump = true;
        audio.gobble();
      }
      if (dashEdge) {
        pendingDash = true;
        audio.whoosh();
      }
      while (accumulator >= STEP) {
        const controls = {
          direction: input.direction(),
          jump: pendingJump,
          jumpHeld,
          dash: pendingDash,
          dashHeld,
          hideHeld: input.hideHeld(),
        };
        pendingJump = false;
        pendingDash = false;
        const events = world.step(STEP, controls, false);
        handleEvents(events);
        accumulator -= STEP;
        if (stateMachine.screen !== SCREEN_PLAY) break;
      }
    } else if (screen === 'title' || screen === SCREEN_HOWTO || screen === SCREEN_BEST) {
      accumulator = 0;
      world.step(STEP, { direction: 0, jump: false, jumpHeld: false, dash: false, dashHeld: false, hideHeld: false }, true);
      if (screen === 'title') audio.startTune();
      else audio.stopTune();
    } else {
      accumulator = 0;
      audio.stopTune();
    }

    drawScene(stateMachine.screen);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stateMachine.pause();
  });

  announce('Wattle Run. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();