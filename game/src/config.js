// Shared tuning constants for Wattle Run. One place to read the size of the world, the physics
// numbers and the handful of event flags the modules pass between each other. One clear job:
// hold the numbers so the other files stay about behaviour, not magic values.

export const VIEW_W = 1280;
export const VIEW_H = 720;

/** Top of the ground: the turkey's feet and the props rest on this line. */
export const GROUND_Y = 560;

/** Fixed simulation step, in seconds. The loop in main.js advances in these. */
export const STEP = 1 / 60;

/** World pixels per displayed metre, for the distance readout and progress bar. */
export const PIXELS_PER_METRE = 30;

/** The three stages, each a [startX, endX] slice of the world, and the escape gate beyond them. */
export const STAGES = [
  { name: 'Farmyard', start: 0, end: 10000 },
  { name: 'Barn & Orchard', start: 10000, end: 20000 },
  { name: 'Farm Kitchen', start: 20000, end: 33000 },
];
export const GATE_X = 33000;

/** Turkey movement. */
export const TURKEY = {
  width: 66,
  height: 74,
  runSpeed: 300,
  dashSpeed: 640,
  jumpVelocity: -760,
  flapVelocity: -640,
  gravity: 2100,
  maxFall: 1200,
  dashDuration: 0.22,
  dashCooldown: 0.35,
};

/** Farmer chase tuning. He matches Tom's pace, so a clean run is a narrow escape. */
export const FARMER = {
  width: 70,
  height: 96,
  chaseSpeed: 286,
  lungeSpeed: 520,
  sightRange: 520,
  catchRange: 46,
};

/** Event flags a single step can raise; world.step returns a bitmask of these. */
export const EVENT_NONE = 0;
export const EVENT_HIT = 1 << 0;
export const EVENT_CAUGHT = 1 << 1;
export const EVENT_ESCAPED = 1 << 2;
export const EVENT_SPOTTED = 1 << 3;
export const EVENT_STAGE = 1 << 4;
export const EVENT_PICKUP = 1 << 5;

/** Screens the state machine moves between. */
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

/** localStorage key for the best-runs table. */
export const BEST_KEY = 'wattle-run-best-v1';

/** One-shot actions input.js collects for the screen state machine (a bitmask). */
export const ACTION_NONE = 0;
export const ACTION_CONFIRM = 1 << 0;
export const ACTION_PAUSE = 1 << 1;
export const ACTION_MUTE = 1 << 2;