// Keyboard and mouse input. createInput(canvas) reads the arrow/WASD keys, Space, Shift and
// S/Down, turns them into the per-step controls the turkey reads (direction, jump, dash, hide),
// and collects one-shot actions (confirm, pause, mute) for the screen state machine. Space and
// Enter and a click all confirm, so the title and end screens are keyboard- and mouse-playable.
// One clear job: turn raw events into the game's controls.

import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE } from './config.js';

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const DASH = new Set(['ShiftLeft', 'ShiftRight']);
const HIDE = new Set(['ArrowDown', 'KeyS']);

export function createInput(canvas) {
  const down = new Set();
  let actions = 0;
  // One-shot presses, queued on the keydown itself so a quick tap is never lost between frames.
  let jumpQueued = false;
  let dashQueued = false;

  function onKeyDown(event) {
    if (isGameKey(event.code)) event.preventDefault();
    if (event.repeat) return;
    down.add(event.code);
    if (JUMP.has(event.code)) jumpQueued = true;
    if (DASH.has(event.code)) dashQueued = true;
    if (event.code === 'KeyP' || event.code === 'Escape') actions |= ACTION_PAUSE;
    if (event.code === 'KeyM') actions |= ACTION_MUTE;
    if (event.code === 'Enter' || event.code === 'Space') actions |= ACTION_CONFIRM;
  }
  function onKeyUp(event) {
    down.delete(event.code);
  }
  function onClick() {
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onClick);

  function anyHeld(set) {
    for (const code of set) if (down.has(code)) return true;
    return false;
  }

  return {
    /** -1, 0 or 1: which way the turkey is being pushed this step. */
    direction() {
      return (anyHeld(RIGHT) ? 1 : 0) - (anyHeld(LEFT) ? 1 : 0);
    },
    jumpHeld() {
      return anyHeld(JUMP);
    },
    dashHeld() {
      return anyHeld(DASH);
    },
    /** True once per jump key press; the press is queued even if it lands between frames. */
    takeJump() {
      const queued = jumpQueued;
      jumpQueued = false;
      return queued;
    },
    /** True once per dash key press. */
    takeDash() {
      const queued = dashQueued;
      dashQueued = false;
      return queued;
    },
    hideHeld() {
      return anyHeld(HIDE);
    },
    /** Drain the one-shot actions collected since the last call. */
    takeActions() {
      const out = actions;
      actions = 0;
      return out;
    },
    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onClick);
    },
  };
}

function isGameKey(code) {
  return (
    LEFT.has(code) ||
    RIGHT.has(code) ||
    JUMP.has(code) ||
    DASH.has(code) ||
    HIDE.has(code) ||
    code === 'KeyP' ||
    code === 'KeyM' ||
    code === 'Enter' ||
    code === 'Escape'
  );
}

export { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE };