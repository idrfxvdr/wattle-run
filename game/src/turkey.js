// Tom, the player: a plump bronze turkey. turkey.js owns his physics and nothing else — running,
// jumping, the double-jump flap, the dash and hiding. updateTurkey reads the controls, moves him,
// and leaves the drawing to art.js. One clear job: the player's movement.

import { GROUND_Y, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: 160,
    y: GROUND_Y - TURKEY.height,
    vx: 0,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    onGround: true,
    jumps: 0,
    facing: 1,
    runPhase: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashMeter: 100,
    hiding: false,
    hideSpot: null,
    invuln: 0,
    flash: 0,
    flap: 0,
  };
}

/** Put Tom back at the start of a fresh run. */
export function resetTurkey(turkey) {
  const fresh = createTurkey();
  Object.assign(turkey, fresh);
}

/**
 * Advance Tom one fixed step.
 * controls: { direction, jump (edge), jumpHeld, dash (edge), dashHeld, hideHeld }
 * Returns true when a jump or flap actually fired (so audio can gobble).
 */
export function updateTurkey(turkey, controls, dt) {
  let jumped = false;

  if (turkey.invuln > 0) turkey.invuln -= dt;
  if (turkey.flash > 0) turkey.flash -= dt;
  if (turkey.flap > 0) turkey.flap -= dt;
  if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;

  // Hiding: only possible while on the ground and inside a hide spot; movement is locked.
  if (controls.hideHeld && turkey.onGround && turkey.hideSpot && !turkey.hiding) {
    turkey.hiding = true;
  } else if (!controls.hideHeld && turkey.hiding) {
    turkey.hiding = false;
  }
  if (turkey.hiding) {
    turkey.vx = 0;
    turkey.vy = 0;
    return jumped;
  }

  // Dash: a short burst of speed that spends the dash meter.
  if (controls.dash && turkey.dashCooldown <= 0 && turkey.dashMeter >= 40) {
    turkey.dashTimer = TURKEY.dashDuration;
    turkey.dashCooldown = TURKEY.dashCooldown;
    turkey.dashMeter -= 40;
  }
  if (turkey.dashTimer > 0) turkey.dashTimer -= dt;

  const dashing = turkey.dashTimer > 0;
  const speed = dashing ? TURKEY.dashSpeed : TURKEY.runSpeed;

  if (controls.direction !== 0) {
    turkey.vx = controls.direction * speed;
    turkey.facing = controls.direction;
  } else {
    turkey.vx = 0;
  }

  // Jumping and the mid-air flap (double jump).
  if (controls.jump) {
    if (turkey.onGround) {
      turkey.vy = TURKEY.jumpVelocity;
      turkey.onGround = false;
      turkey.jumps = 1;
      jumped = true;
    } else if (turkey.jumps < 2) {
      turkey.vy = TURKEY.flapVelocity;
      turkey.jumps = 2;
      turkey.flap = 0.18;
      jumped = true;
    }
  }

  // Gravity.
  turkey.vy += TURKEY.gravity * dt;
  if (turkey.vy > TURKEY.maxFall) turkey.vy = TURKEY.maxFall;

  turkey.x += turkey.vx * dt;
  turkey.y += turkey.vy * dt;

  // Land on the ground line.
  if (turkey.y + turkey.height >= GROUND_Y) {
    turkey.y = GROUND_Y - turkey.height;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.jumps = 0;
  } else {
    turkey.onGround = false;
  }

  if (turkey.x < 40) turkey.x = 40;

  // Run cycle phase for the leg animation.
  if (turkey.onGround && Math.abs(turkey.vx) > 10) {
    turkey.runPhase += dt * (dashing ? 22 : 14);
  }

  // Dash meter slowly refills when not dashing.
  if (!dashing && turkey.dashMeter < 100) {
    turkey.dashMeter = Math.min(100, turkey.dashMeter + 18 * dt);
  }

  return jumped;
}

/** A hazard hit: lose control briefly, knock Tom back, flash, and grant brief invulnerability. */
export function knockbackTurkey(turkey, fromX) {
  turkey.vx = turkey.x < fromX ? -260 : 260;
  turkey.vy = -360;
  turkey.onGround = false;
  turkey.invuln = 1.1;
  turkey.flash = 1.1;
  turkey.hiding = false;
}