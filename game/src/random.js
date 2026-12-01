// A tiny deterministic random source (LCG) for the staged screenshots and
// any simulation that must replay the same way every time. The live game
// uses Math.random; the shots use this one, seeded 20261201.

export function makeLcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Roll a value in [0, 1) from a supplied source, defaulting to Math.random. */
export function roll(source) {
  return typeof source === 'function' ? source() : Math.random();
}
