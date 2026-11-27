// Farmer Hollis: straw hat, overalls, a big roasting pan in one hand and a net in the other.
// farmer.js is his brain — a small state machine. He chases from behind, loses sight when Tom
// hides, searches with a "?" bubble, spots with a "!" and a sting, and corners with a net lunge.
// One clear job: the farmer's behaviour. Drawing lives in art.js.

import { FARMER } from './config.js';

export const FARMER_CHASE = 'chase';
export const FARMER_LOSE = 'lose';
export const FARMER_SEARCH = 'search';
export const FARMER_SPOT = 'spot';
export const FARMER_CORNER = 'corner';

export function createFarmer() {
  return {
    x: -160,
    y: 0,
    width: FARMER.width,
    height: FARMER.height,
    state: FARMER_CHASE,
    timer: 0,
    surge: 0,
    surgeTimer: 4.5,
    facing: 1,
    runPhase: 0,
    bubble: '',
    bubbleTimer: 0,
    lunge: 0,
    sawHide: false,
    searchTarget: 0,
  };
}

export function resetFarmer(farmer) {
  Object.assign(farmer, createFarmer());
}

function setState(farmer, state) {
  farmer.state = state;
  farmer.timer = 0;
}

/**
 * Advance Hollis one step.
 * world gives { turkey, gateX }. Returns { spotted: bool } when he newly spots Tom this step,
 * so world.step can play the sting and raise EVENT_SPOTTED.
 */
export function updateFarmer(farmer, world, dt) {
  const turkey = world.turkey;
  const gap = turkey.x - farmer.x;
  farmer.facing = gap >= 0 ? 1 : -1;
  if (farmer.bubbleTimer > 0) farmer.bubbleTimer -= dt;
  else farmer.bubble = '';

  // Did Hollis see Tom slip into a hiding place? He only loses sight if he did not.
  if (turkey.hiding && !farmer.sawHide) {
    // Tom is hidden and Hollis did not watch him go in: break sight.
    if (farmer.state === FARMER_CHASE || farmer.state === FARMER_SPOT || farmer.state === FARMER_CORNER) {
      setState(farmer, FARMER_SEARCH);
      farmer.bubble = '?';
      farmer.bubbleTimer = 1.2;
      farmer.searchTarget = turkey.x;
    }
  }
  if (!turkey.hiding) farmer.sawHide = false;

  const canSee =
    !turkey.hiding &&
    gap > -40 &&
    gap < FARMER.sightRange &&
    (farmer.state === FARMER_CHASE || farmer.state === FARMER_SEARCH || farmer.state === FARMER_LOSE);

  let spottedNow = false;

  farmer.timer += dt;
  switch (farmer.state) {
    case FARMER_CHASE: {
      // He matches Tom's pace, then surges every few seconds: the gap keeps closing.
      if (farmer.surge > 0) farmer.surge -= dt;
      else {
        farmer.surgeTimer -= dt;
        if (farmer.surgeTimer <= 0) {
          farmer.surge = 1.1;
          farmer.surgeTimer = 5.5;
        }
      }
      const speed = FARMER.chaseSpeed * (farmer.surge > 0 ? 1.25 : 1) * (gap > 900 ? 1.45 : gap < 200 ? 0.9 : 1);
      // Close the gap; if very close, lunge with the net.
      if (gap < 120 && !turkey.hiding) {
        setState(farmer, FARMER_CORNER);
        farmer.lunge = 0.5;
      } else {
        farmer.x += speed * dt;
      }
      if (canSee && gap < FARMER.sightRange * 0.7 && farmer.bubble !== '!') {
        // Already chasing; no new spot event.
      }
      break;
    }
    case FARMER_SEARCH: {
      // Look around near where he lost Tom; if he re-spots, sting.
      farmer.x += Math.sin(farmer.timer * 3) * 40 * dt;
      if (canSee) {
        setState(farmer, FARMER_SPOT);
        farmer.bubble = '!';
        farmer.bubbleTimer = 1.0;
        spottedNow = true;
      } else if (farmer.timer > 1.0) {
        setState(farmer, FARMER_CHASE);
      }
      break;
    }
    case FARMER_SPOT: {
      farmer.bubble = '!';
      farmer.bubbleTimer = 0.5;
      if (turkey.hiding) {
        setState(farmer, FARMER_SEARCH);
      } else if (farmer.timer > 0.45) {
        setState(farmer, FARMER_CHASE);
      }
      break;
    }
    case FARMER_CORNER: {
      // Lunge forward with the net.
      farmer.x += FARMER.lungeSpeed * dt * (farmer.facing >= 0 ? 1 : 1);
      farmer.lunge -= dt;
      if (farmer.lunge <= 0) setState(farmer, FARMER_CHASE);
      break;
    }
    case FARMER_LOSE:
    default: {
      if (canSee) {
        setState(farmer, FARMER_SPOT);
        farmer.bubble = '!';
        farmer.bubbleTimer = 1.0;
        spottedNow = true;
      } else {
        setState(farmer, FARMER_SEARCH);
      }
      break;
    }
  }

  // From chase, if Tom is visible and far, occasionally reassert a spot.
  if (farmer.state === FARMER_CHASE && canSee && gap > FARMER.sightRange * 0.7 && farmer.timer > 2.2) {
    farmer.timer = 0;
  }

  farmer.runPhase += dt * 12;
  return { spotted: spottedNow };
}

/** True when Hollis has reached Tom and the run is over. */
export function farmerCaught(farmer, turkey) {
  if (turkey.hiding) return false;
  return Math.abs(farmer.x - turkey.x) < FARMER.catchRange && Math.abs(farmer.y - turkey.y) < 120;
}