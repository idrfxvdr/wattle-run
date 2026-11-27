// Sound, all synthesised with WebAudio oscillators and a noise buffer — no audio files. audio.js
// exposes one-shot cues (gobble on jump, sting on spotted, whoosh on dash, sizzle near the oven)
// and a short looping autumn tune for the title. Mute with M. One clear job: the sound.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let noiseBuffer = null;
  let tuneTimer = null;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
    const len = ctx.sampleRate * 0.5;
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.5, slideTo = null) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, gain = 0.4, filterFreq = 1200) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterFreq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + dur);
  }

  return {
    resume() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    gobble() {
      tone(360, 0.12, 'sawtooth', 0.4, 520);
      setTimeout(() => tone(300, 0.1, 'sawtooth', 0.3, 240), 60);
    },
    sting() {
      tone(880, 0.18, 'square', 0.35, 1320);
    },
    whoosh() {
      noise(0.25, 0.5, 700);
    },
    sizzle() {
      noise(0.4, 0.25, 3000);
    },
    hit() {
      tone(180, 0.2, 'square', 0.4, 90);
      noise(0.15, 0.3, 500);
    },
    pickup() {
      tone(660, 0.08, 'triangle', 0.3, 990);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.4), i * 130));
    },
    lose() {
      [400, 320, 240].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sawtooth', 0.4), i * 160));
    },
    startTune() {
      if (tuneTimer) return;
      const notes = [392, 440, 523, 440, 392, 330, 392];
      let i = 0;
      tuneTimer = setInterval(() => {
        tone(notes[i % notes.length], 0.28, 'triangle', 0.25);
        i += 1;
      }, 420);
    },
    stopTune() {
      if (tuneTimer) clearInterval(tuneTimer);
      tuneTimer = null;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.35;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}