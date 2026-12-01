// Sunpetal Hollow — sound. Everything is synthesised with WebAudio: one
// shared AudioContext, one tone per note (oscillator + gain envelope).
// No audio files, and nothing sounds while muted or before a first gesture.

/** A tone: oscillator + gain that decays exponentially to silence. */
function tone(ctx, freq, type, duration, volume, when = 0) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function createSoundKit(isMuted) {
  let ctx = null;

  const context = () => {
    if (typeof window === 'undefined' || !window.AudioContext) return null;
    if (!ctx) ctx = new window.AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  };

  const play = (notes) => {
    if (isMuted()) return;
    const audio = context();
    if (!audio) return;
    let at = 0;
    for (const [freq, type, duration, volume] of notes) {
      tone(audio, freq, type, duration, volume, at);
      at += duration * 0.6;
    }
  };

  return {
    plant: () => play([[320, 'triangle', 0.12, 0.14]]),
    water: () => play([[520, 'sine', 0.1, 0.08], [660, 'sine', 0.14, 0.06]]),
    harvest: () => play([[660, 'triangle', 0.1, 0.14], [880, 'triangle', 0.16, 0.12]]),
    coin: () => play([[990, 'square', 0.08, 0.05], [1320, 'square', 0.14, 0.05]]),
    error: () => play([[160, 'sawtooth', 0.16, 0.07]]),
    day: () => play([[440, 'sine', 0.12, 0.1], [554, 'sine', 0.12, 0.1], [659, 'sine', 0.2, 0.1]]),
  };
}
