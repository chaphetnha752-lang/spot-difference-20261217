// Tiny WebAudio synth: soft chimes, a wooden thud for misses, a little
// pentatonic arpeggio for the win, and a very quiet evening ambience bed.
// No audio files, everything is oscillators and filtered noise.

let ctx = null;
let master = null;
let muted = false;
let ambienceStarted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
  if (c && !ambienceStarted) { ambienceStarted = true; startAmbience(c); }
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.9;
}
export function isMuted() { return muted; }

function tone(freq, t0, dur, type = 'sine', vol = 0.22, slideTo = null) {
  const c = ensure();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

// found one: two-note bell, pitch climbs with the combo
export function sfxFound(combo = 0) {
  const c = ensure(); if (!c) return;
  const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
  const t = c.currentTime;
  tone(base, t, 0.55, 'sine', 0.26);
  tone(base * 1.5, t + 0.07, 0.6, 'sine', 0.2);
  tone(base * 2, t + 0.07, 0.35, 'triangle', 0.08);
}

export function sfxMiss() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  tone(150, t, 0.22, 'triangle', 0.30, 82);
  tone(96, t, 0.26, 'sine', 0.26, 60);
}

export function sfxHint() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  tone(1180, t, 0.4, 'sine', 0.14);
  tone(1560, t + 0.12, 0.5, 'sine', 0.12);
}

export function sfxClick() {
  const c = ensure(); if (!c) return;
  tone(840, c.currentTime, 0.08, 'triangle', 0.10);
}

export function sfxWin() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  // pentatonic run up, then a soft chord
  [523.25, 587.33, 659.25, 783.99, 880, 1046.5].forEach((f, i) => {
    tone(f, t + i * 0.13, 0.7, 'sine', 0.22);
    tone(f * 2, t + i * 0.13, 0.3, 'triangle', 0.05);
  });
  [523.25, 659.25, 783.99].forEach((f) => tone(f, t + 0.85, 1.4, 'sine', 0.13));
}

export function sfxLose() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  [392, 349.23, 311.13].forEach((f, i) => tone(f, t + i * 0.2, 0.55, 'triangle', 0.18));
}

function startAmbience(c) {
  // gentle filtered noise = river / evening air, plus sparse cricket chirps
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    d[i] = last * 2.4;
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filt = c.createBiquadFilter();
  filt.type = 'lowpass';
  filt.frequency.value = 420;
  const g = c.createGain();
  g.gain.value = 0.05;
  src.connect(filt).connect(g).connect(master);
  src.start();
  const chirp = () => {
    if (!ctx) return;
    const t = c.currentTime + 0.05;
    for (let i = 0; i < 3; i++) tone(4200 + Math.random() * 600, t + i * 0.09, 0.05, 'sine', 0.012);
    setTimeout(chirp, 2600 + Math.random() * 5200);
  };
  setTimeout(chirp, 1800);
}
