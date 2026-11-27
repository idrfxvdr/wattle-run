// A seeded pseudo-random generator (mulberry32) so a ?seed=N run always builds the same
// stage layout and the same screenshot. createRandom returns a function in [0, 1); the helpers
// range, int and pick build on it. One clear job: deterministic randomness for the whole game.

export function createRandom(seed) {
  let a = seed >>> 0;
  const next = function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (lo, hi) => lo + (hi - lo) * next();
  next.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * next());
  next.pick = (list) => list[Math.floor(next() * list.length) % list.length];
  return next;
}