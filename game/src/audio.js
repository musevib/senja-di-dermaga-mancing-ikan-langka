// Suara kecil dari WebAudio, tanpa berkas eksternal.
// Semua suara dibuat dari osilator dan derau pendek.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, seconds, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + seconds);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  } catch {
    // Suara gagal tidak boleh mengganggu permainan.
  }
}

function noiseBurst(seconds, gain = 0.1, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + delay;
    const len = Math.floor(ac.sampleRate * seconds);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t0);
  } catch {
    // Abaikan kegagalan audio.
  }
}

export function playCast() {
  tone(620, 0.16, 'sine', 0.07, 240);
}

export function playSplash(big = false) {
  noiseBurst(big ? 0.35 : 0.18, big ? 0.16 : 0.09);
  tone(big ? 180 : 260, 0.12, 'sine', 0.06, 90);
}

export function playBite() {
  tone(880, 0.09, 'square', 0.06);
  tone(1174, 0.12, 'square', 0.06, null, 0.08);
}

export function playReelClick() {
  tone(1400, 0.03, 'square', 0.025);
}

export function playSnap() {
  noiseBurst(0.12, 0.14);
  tone(1200, 0.2, 'sawtooth', 0.08, 120);
}

export function playCatch(rarity = 0) {
  const base = 523 + rarity * 60;
  tone(base, 0.14, 'triangle', 0.1);
  tone(base * 1.25, 0.14, 'triangle', 0.1, null, 0.1);
  tone(base * 1.5, 0.22, 'triangle', 0.11, null, 0.2);
  if (rarity >= 3) tone(base * 2, 0.3, 'triangle', 0.1, null, 0.32);
}

export function playCoin() {
  tone(988, 0.08, 'square', 0.05);
  tone(1318, 0.14, 'square', 0.05, null, 0.07);
}

export function playClick() {
  tone(700, 0.05, 'triangle', 0.05);
}
