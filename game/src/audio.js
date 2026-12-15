// Tiny WebAudio synth for Twin Lanterns: every sound is generated, no files.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, startIn, duration, type, gainPeak, slideTo = null) {
  const audio = ensureContext();
  if (!audio || muted) return;
  const start = audio.currentTime + startIn;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

// A bright two-note chime; the pitch climbs with the find streak.
export function playFind(streak) {
  const base = 660 * Math.pow(2, Math.min(streak - 1, 7) / 12);
  tone(base, 0, 0.28, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.34, 'sine', 0.13);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.06);
}

export function playMiss() {
  tone(196, 0, 0.22, 'triangle', 0.12, 147);
}

export function playHint() {
  tone(880, 0, 0.4, 'sine', 0.08, 1175);
  tone(1319, 0.12, 0.36, 'sine', 0.05);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.13));
  tone(1319, 0.55, 0.7, 'sine', 0.1);
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.45, 'triangle', 0.11));
}

export function playTick() {
  tone(1175, 0, 0.07, 'square', 0.03);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
