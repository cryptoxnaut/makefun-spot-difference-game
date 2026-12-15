// Tiny synthesized sound kit: every note is WebAudio, no audio files.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = Boolean(value); }
export function isMuted() { return muted; }

function tone(freq, start, length, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playClick() { tone(660, 0, 0.07, 'triangle', 0.08); }

// A rising lantern chime; longer streaks climb the pentatonic ladder.
export function playFound(streak = 1) {
  const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
  const base = ladder[Math.min(ladder.length - 1, Math.max(0, streak - 1))];
  tone(base, 0, 0.34, 'sine', 0.2);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.13);
  tone(base * 2, 0.14, 0.36, 'triangle', 0.09);
}

export function playWrong() {
  tone(196, 0, 0.22, 'sawtooth', 0.07);
  tone(147, 0.08, 0.26, 'sawtooth', 0.06);
}

export function playHint() {
  tone(1046.5, 0, 0.2, 'sine', 0.12);
  tone(1568, 0.1, 0.28, 'sine', 0.1);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.16));
  tone(1568, 0.72, 0.8, 'sine', 0.14);
}

export function playStart() {
  tone(392, 0, 0.18, 'triangle', 0.12);
  tone(587.33, 0.1, 0.24, 'triangle', 0.12);
}
