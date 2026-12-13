// Keadaan satu sesi mancing: waktu, poin, koin, umpan, keranjang,
// album koleksi, dan perlengkapan. Semua perubahan skor lewat sini.

import { BAITS, SPOTS, coinsFor, pointsFor } from './fish-species.js';

export const SESSION_SECONDS = 180;

export const SHOP_ITEMS = [
  { id: 'bait-cacing', name: 'Umpan Cacing x5', note: 'Stok umpan dasar', cost: 10, kind: 'bait', baitId: 'cacing', amount: 5 },
  { id: 'bait-udang', name: 'Umpan Udang x3', note: 'Ikan besar & karang', cost: 25, kind: 'bait', baitId: 'udang', amount: 3 },
  { id: 'bait-pelet', name: 'Pelet Emas x1', note: 'Magnet ikan langka', cost: 40, kind: 'bait', baitId: 'pelet', amount: 1 },
  { id: 'line-up', name: 'Senar Kuat +1', note: 'Tegangan naik lebih lambat', cost: 70, kind: 'line', maxLevel: 3, costs: [70, 120, 180] },
  { id: 'rod-up', name: 'Joran Lentur +1', note: 'Tarik lebih cepat, jendela sentak lebar', cost: 70, kind: 'rod', maxLevel: 3, costs: [70, 120, 180] },
];

export function createSession() {
  return {
    screen: 'title',
    phase: 'aim',
    paused: false,
    muted: false,
    timeLeft: SESSION_SECONDS,
    elapsed: 0,
    timeUp: false,
    points: 0,
    coins: 30,
    coinsEarned: 0,
    caughtCount: 0,
    spotIndex: 0,
    baitIndex: 0,
    baitStock: { cacing: 8, udang: 2, pelet: 0 },
    lineLevel: 0,
    rodLevel: 0,
    basket: [],
    log: [],
    album: {},
    heaviest: null,
    cast: null,
    fight: null,
    lastCatch: null,
    toast: null,
    toastTime: 0,
    emergencyUsedAt: -999,
    overlayReturn: 'aim',
  };
}

export function currentSpot(state) {
  return SPOTS[state.spotIndex];
}

export function currentBait(state) {
  return BAITS[state.baitIndex];
}

// 0 = senja terang, 1 = malam penuh. Malam tiba di paruh akhir sesi.
export function nightFactor(state) {
  const t = state.elapsed / SESSION_SECONDS;
  if (t < 0.33) return t / 0.33 * 0.25;
  if (t < 0.66) return 0.25 + (t - 0.33) / 0.33 * 0.5;
  return Math.min(1, 0.75 + (t - 0.66) / 0.34 * 0.25);
}

export function phaseLabel(state) {
  const n = nightFactor(state);
  if (n < 0.3) return 'Senja';
  if (n < 0.75) return 'Senja ke Malam';
  return 'Malam';
}

export function showToast(state, text, seconds = 2.4) {
  state.toast = text;
  state.toastTime = seconds;
}

export function totalBait(state) {
  return state.baitStock.cacing + state.baitStock.udang + state.baitStock.pelet;
}

// Kalau umpan habis dan koin tidak cukup buat beli, nelayan sebelah
// memberi umpan darurat supaya sesi tidak macet.
export function ensureBait(state) {
  if (totalBait(state) > 0) return;
  if (state.coins >= 10) {
    showToast(state, 'Umpan habis! Beli di Toko (T).', 3);
    return;
  }
  if (state.elapsed - state.emergencyUsedAt < 45) return;
  state.emergencyUsedAt = state.elapsed;
  state.baitStock.cacing += 3;
  state.baitIndex = 0;
  showToast(state, 'Nelayan sebelah memberi 3 Umpan Cacing.', 3);
}

export function addCatch(state, species, kg) {
  const points = pointsFor(species, kg);
  const coins = coinsFor(points);
  const entry = { speciesId: species.id, kg, points, coins, at: state.elapsed };
  const isNew = !state.album[species.id];
  state.points += points;
  state.caughtCount += 1;
  state.basket.push(entry);
  state.log.unshift(entry);
  if (state.log.length > 24) state.log.pop();
  const albumEntry = state.album[species.id] ?? { count: 0, heaviestKg: 0 };
  albumEntry.count += 1;
  albumEntry.heaviestKg = Math.max(albumEntry.heaviestKg, kg);
  state.album[species.id] = albumEntry;
  if (!state.heaviest || kg > state.heaviest.kg) {
    state.heaviest = { speciesId: species.id, kg, points };
  }
  state.lastCatch = { ...entry, isNew };
  return state.lastCatch;
}

export function basketValue(state) {
  return state.basket.reduce((sum, e) => sum + e.coins, 0);
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) return 0;
  state.coins += value;
  state.coinsEarned += value;
  state.basket = [];
  return value;
}

export function shopCost(state, item) {
  if (item.kind === 'line') return item.costs[state.lineLevel] ?? null;
  if (item.kind === 'rod') return item.costs[state.rodLevel] ?? null;
  return item.cost;
}

export function buyItem(state, item) {
  const cost = shopCost(state, item);
  if (cost === null) return { ok: false, reason: 'Sudah level maksimal.' };
  if (state.coins < cost) return { ok: false, reason: 'Koin tidak cukup. Jual isi keranjang dulu.' };
  state.coins -= cost;
  if (item.kind === 'bait') {
    state.baitStock[item.baitId] += item.amount;
    return { ok: true, reason: `${item.name} masuk kantong umpan.` };
  }
  if (item.kind === 'line') {
    state.lineLevel += 1;
    return { ok: true, reason: `Senar Kuat level ${state.lineLevel}.` };
  }
  state.rodLevel += 1;
  return { ok: true, reason: `Joran Lentur level ${state.rodLevel}.` };
}

export function speciesDiscovered(state) {
  return Object.keys(state.album).length;
}

export function titleForScore(points) {
  if (points >= 1200) return 'Raja Arwana Bulan';
  if (points >= 800) return 'Legenda Muara';
  if (points >= 450) return 'Pemburu Senja';
  if (points >= 200) return 'Penjaga Dermaga';
  return 'Pemancing Pemula';
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function formatKg(kg) {
  return kg < 1 ? `${Math.round(kg * 1000)} g` : `${kg.toFixed(2)} kg`;
}
