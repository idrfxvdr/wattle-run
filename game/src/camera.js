// The scrolling camera. camera.js keeps Tom a comfortable third of the way from the left and
// eases toward that target, so the parallax background and the world scroll smoothly. One clear
// job: where the view is.

import { VIEW_W } from './config.js';

export function createCamera() {
  return { x: 0, shake: 0 };
}

export function resetCamera(camera) {
  camera.x = 0;
  camera.shake = 0;
}

/** Ease the camera toward Tom and decay any screen shake. */
export function updateCamera(camera, turkey, dt) {
  const target = turkey.x - VIEW_W * 0.34;
  camera.x += (target - camera.x) * Math.min(1, dt * 6);
  if (camera.x < 0) camera.x = 0;
  if (camera.shake > 0) camera.shake = Math.max(0, camera.shake - dt * 3);
}

/** Add a kick of screen shake (used on hits and the farmer's lunge). */
export function shakeCamera(camera, amount) {
  camera.shake = Math.min(1, camera.shake + amount);
}