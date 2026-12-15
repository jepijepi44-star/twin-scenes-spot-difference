// Synthesized sound only — small WebAudio chimes, no audio files. The context
// is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function sfxFind(streak) {
  const base = SCALE[Math.min(streak - 1, SCALE.length - 2)];
  tone(base, 0, 0.34, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.16);
}

export function sfxWrong() {
  tone(160, 0, 0.22, 'sawtooth', 0.07);
  tone(120, 0.05, 0.26, 'sawtooth', 0.06);
}

export function sfxHint() {
  tone(1567.98, 0, 0.5, 'sine', 0.1);
  tone(2093, 0.12, 0.55, 'sine', 0.08);
}

export function sfxTick() { tone(1046.5, 0, 0.09, 'square', 0.045); }

export function sfxClear() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.17));
}

export function sfxOver() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.5, 'triangle', 0.15));
}

export function sfxClick() { tone(740, 0, 0.08, 'triangle', 0.08); }
