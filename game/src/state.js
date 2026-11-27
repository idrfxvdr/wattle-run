// The screen state machine and the best-runs table. state.js holds which screen is showing
// (title, how-to, best, play, paused, caught, escaped), moves between them on the one-shot
// actions input.js reports, and reads/writes the best runs in localStorage (guarded by try/catch
// so private windows still play). One clear job: the screens' flow.

import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './config.js';

export const SCREEN_HOWTO = 'howto';
export const SCREEN_BEST = 'best';

export function createStateMachine() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let lastResult = null;

  function setScreen(next) {
    screen = next;
  }

  return {
    get screen() {
      return screen;
    },
    get best() {
      return best;
    },
    get lastResult() {
      return lastResult;
    },
    /** Record a finished run; returns { stars, isBest } for the end screen. */
    recordRun(result) {
      const stars = result.stars;
      const isBest = !best || result.score > best.score;
      const entry = { score: result.score, metres: result.metres, stars, time: result.time };
      lastResult = { ...result, stars, isBest };
      if (isBest) best = { score: result.score, metres: result.metres };
      const runs = readRuns();
      runs.push(entry);
      runs.sort((a, b) => b.score - a.score);
      saveRuns(runs.slice(0, 8));
      saveBest(best);
      return lastResult;
    },
    /** Apply one-shot actions; returns { started } when a run should (re)start. */
    handleActions(actions, audio) {
      if (actions & ACTION_MUTE) {
        const muted = audio.toggleMute();
        return { started: false, muted };
      }
      if (screen === SCREEN_TITLE) {
        if (actions & ACTION_CONFIRM) {
          setScreen(SCREEN_PLAY);
          return { started: true };
        }
      } else if (screen === SCREEN_HOWTO || screen === SCREEN_BEST) {
        if (actions & ACTION_CONFIRM) setScreen(SCREEN_TITLE);
      } else if (screen === SCREEN_PLAY) {
        if (actions & ACTION_PAUSE) setScreen(SCREEN_PAUSED);
      } else if (screen === SCREEN_PAUSED) {
        if (actions & (ACTION_PAUSE | ACTION_CONFIRM)) setScreen(SCREEN_PLAY);
      } else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
        if (actions & ACTION_CONFIRM) {
          setScreen(SCREEN_PLAY);
          return { started: true };
        }
      }
      return { started: false };
    },
    /** Move to an end screen after a run finishes. */
    finish(status, result) {
      const rec = this.recordRun(result);
      setScreen(status === 'escaped' ? SCREEN_ESCAPED : SCREEN_CAUGHT);
      return rec;
    },
    pause() {
      if (screen === SCREEN_PLAY) setScreen(SCREEN_PAUSED);
    },
    resume() {
      if (screen === SCREEN_PAUSED) setScreen(SCREEN_PLAY);
    },
    toTitle() {
      setScreen(SCREEN_TITLE);
    },
    openHowTo() {
      setScreen(SCREEN_HOWTO);
    },
    openBest() {
      setScreen(SCREEN_BEST);
    },
  };
}

function readRuns() {
  try {
    return JSON.parse(window.localStorage.getItem('wattle-run-best-v1') ?? '[]');
  } catch {
    return [];
  }
}
function saveRuns(runs) {
  try {
    window.localStorage.setItem('wattle-run-best-v1', JSON.stringify(runs));
  } catch {
    /* storage off: runs last this visit only */
  }
}
function readBest() {
  try {
    return JSON.parse(window.localStorage.getItem('wattle-run-best-v1') ?? 'null');
  } catch {
    return null;
  }
}
function saveBest(best) {
  try {
    window.localStorage.setItem('wattle-run-best-v1', JSON.stringify(best));
  } catch {
    /* ignore */
  }
}

export { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE };