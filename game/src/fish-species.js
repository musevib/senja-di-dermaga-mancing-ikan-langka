// Data ikan, spot mancing, dan umpan untuk Senja di Dermaga.
// Setiap spesies punya bobot kemunculan per spot, kedalaman, umpan, dan waktu,
// plus pola perlawanan saat ditarik supaya tiap ikan terasa beda.

export const RARITIES = [
  { id: 'umum', label: 'Umum', color: '#b8c4ce', glow: '#e8f1f6' },
  { id: 'jarang', label: 'Jarang', color: '#7fd08a', glow: '#d9f5de' },
  { id: 'langka', label: 'Langka', color: '#6db7ff', glow: '#d8ecff' },
  { id: 'epik', label: 'Epik', color: '#c792ff', glow: '#f0e2ff' },
  { id: 'legendaris', label: 'Legendaris', color: '#ffc857', glow: '#fff3cf' },
];

export const SPOTS = [
  {
    id: 'dermaga',
    name: 'Dermaga Kayu',
    note: 'Seimbang, banyak ikan umum',
    waterTint: '#2e5f7a',
  },
  {
    id: 'karang',
    name: 'Karang Senja',
    note: 'Ikan karang, suka air dalam',
    waterTint: '#26506e',
  },
  {
    id: 'muara',
    name: 'Muara Lampu',
    note: 'Air payau, ramai saat malam',
    waterTint: '#2c5a5e',
  },
];

export const BAITS = [
  { id: 'cacing', name: 'Umpan Cacing', note: 'Murah, semua ikan mau', attract: 1.0, rareBoost: 1.0 },
  { id: 'udang', name: 'Umpan Udang', note: 'Ikan karang & besar lebih tertarik', attract: 1.25, rareBoost: 1.7 },
  { id: 'pelet', name: 'Pelet Emas', note: 'Magnet ikan langka', attract: 1.45, rareBoost: 3.2 },
];

export const DEPTHS = [
  { id: 'dangkal', label: 'Dangkal' },
  { id: 'sedang', label: 'Sedang' },
  { id: 'dalam', label: 'Dalam' },
];

// Pola lawan: rest = ikan tenang (saatnya menarik), surge = melawan keras,
// run = berlari menjauh. Durasi dalam detik [min, maks].
function fight(rest, surge, runChance, surgePower, stamina) {
  return { rest, surge, runChance, surgePower, stamina };
}

export const SPECIES = [
  {
    id: 'teri-lampu',
    name: 'Ikan Teri Lampu',
    rarity: 0,
    weightKg: [0.02, 0.15],
    basePoints: 8,
    spots: { dermaga: 10, karang: 4, muara: 8 },
    depths: { dangkal: 10, sedang: 5, dalam: 1 },
    baits: { cacing: 10, udang: 6, pelet: 3 },
    night: 0.7,
    fight: fight([1.4, 2.2], [0.4, 0.7], 0.05, 0.45, 22),
    look: { body: '#cfe3ee', belly: '#f4fafc', fin: '#9fc3d8', stripe: '#7fa8c0', pattern: 'plain', length: 0.62, height: 0.3, tail: 'fork' },
  },
  {
    id: 'seluang-senja',
    name: 'Ikan Seluang Senja',
    rarity: 0,
    weightKg: [0.05, 0.3],
    basePoints: 10,
    spots: { dermaga: 10, karang: 5, muara: 7 },
    depths: { dangkal: 8, sedang: 7, dalam: 2 },
    baits: { cacing: 10, udang: 7, pelet: 4 },
    night: 0.8,
    fight: fight([1.2, 2.0], [0.5, 0.8], 0.08, 0.55, 28),
    look: { body: '#f2c98a', belly: '#fdeeda', fin: '#e0a55e', stripe: '#d98e4a', pattern: 'band', length: 0.7, height: 0.34, tail: 'fork' },
  },
  {
    id: 'kembung-dermaga',
    name: 'Ikan Kembung Dermaga',
    rarity: 0,
    weightKg: [0.2, 0.6],
    basePoints: 15,
    spots: { dermaga: 9, karang: 6, muara: 6 },
    depths: { dangkal: 5, sedang: 9, dalam: 4 },
    baits: { cacing: 8, udang: 9, pelet: 5 },
    night: 0.9,
    fight: fight([1.1, 1.8], [0.6, 1.0], 0.12, 0.7, 36),
    look: { body: '#7fa8c9', belly: '#eaf3f9', fin: '#5d86ab', stripe: '#486e94', pattern: 'stripes', length: 0.78, height: 0.36, tail: 'fork' },
  },
  {
    id: 'kakap-batu',
    name: 'Ikan Kakap Batu',
    rarity: 0,
    weightKg: [0.5, 1.5],
    basePoints: 25,
    spots: { dermaga: 6, karang: 9, muara: 5 },
    depths: { dangkal: 3, sedang: 8, dalam: 7 },
    baits: { cacing: 7, udang: 10, pelet: 6 },
    night: 1.0,
    fight: fight([1.0, 1.6], [0.7, 1.1], 0.15, 0.85, 46),
    look: { body: '#a9805a', belly: '#e8d3ae', fin: '#7d5c3d', stripe: '#6b4e33', pattern: 'spots', length: 0.85, height: 0.42, tail: 'round' },
  },
  {
    id: 'bawal-payau',
    name: 'Ikan Bawal Air Payau',
    rarity: 1,
    weightKg: [0.4, 1.2],
    basePoints: 40,
    spots: { dermaga: 4, karang: 2, muara: 11 },
    depths: { dangkal: 6, sedang: 8, dalam: 3 },
    baits: { cacing: 9, udang: 6, pelet: 7 },
    night: 1.1,
    fight: fight([0.9, 1.5], [0.8, 1.2], 0.18, 0.95, 52),
    look: { body: '#c9cfd6', belly: '#f2f5f7', fin: '#8d97a3', stripe: '#6f7a86', pattern: 'plain', length: 0.66, height: 0.52, tail: 'round' },
  },
  {
    id: 'baronang-karang',
    name: 'Ikan Baronang Karang',
    rarity: 1,
    weightKg: [0.3, 1.0],
    basePoints: 35,
    spots: { dermaga: 2, karang: 12, muara: 2 },
    depths: { dangkal: 7, sedang: 8, dalam: 4 },
    baits: { cacing: 6, udang: 10, pelet: 6 },
    night: 0.9,
    fight: fight([0.9, 1.4], [0.7, 1.2], 0.2, 1.0, 50),
    look: { body: '#e8c96a', belly: '#fbf0cd', fin: '#c9a13e', stripe: '#a8842c', pattern: 'spots', length: 0.68, height: 0.5, tail: 'round' },
  },
  {
    id: 'kerapu-muara',
    name: 'Ikan Kerapu Muara',
    rarity: 1,
    weightKg: [0.8, 2.5],
    basePoints: 45,
    spots: { dermaga: 3, karang: 7, muara: 10 },
    depths: { dangkal: 2, sedang: 7, dalam: 9 },
    baits: { cacing: 5, udang: 11, pelet: 7 },
    night: 1.2,
    fight: fight([0.9, 1.5], [0.9, 1.4], 0.16, 1.1, 64),
    look: { body: '#8a6f4d', belly: '#d9c49a', fin: '#66502f', stripe: '#4f3d24', pattern: 'spots', length: 0.9, height: 0.44, tail: 'round' },
  },
  {
    id: 'lele-rawa',
    name: 'Ikan Lele Rawa Malam',
    rarity: 1,
    weightKg: [1.0, 3.5],
    basePoints: 55,
    spots: { dermaga: 3, karang: 1, muara: 12 },
    depths: { dangkal: 3, sedang: 6, dalam: 10 },
    baits: { cacing: 10, udang: 6, pelet: 8 },
    night: 2.2,
    fight: fight([0.8, 1.3], [1.0, 1.6], 0.22, 1.15, 74),
    look: { body: '#5d6470', belly: '#aab3bd', fin: '#41474f', stripe: '#333940', pattern: 'plain', length: 1.0, height: 0.34, tail: 'round' },
  },
  {
    id: 'koi-emas',
    name: 'Ikan Koi Emas Senja',
    rarity: 2,
    weightKg: [0.6, 2.0],
    basePoints: 90,
    spots: { dermaga: 5, karang: 4, muara: 5 },
    depths: { dangkal: 2, sedang: 6, dalam: 10 },
    baits: { cacing: 2, udang: 5, pelet: 12 },
    night: 1.6,
    fight: fight([0.8, 1.3], [0.9, 1.5], 0.25, 1.25, 80),
    look: { body: '#ffb53e', belly: '#ffe9bd', fin: '#f08c1e', stripe: '#d96f0c', pattern: 'gold', length: 0.88, height: 0.4, tail: 'long' },
  },
  {
    id: 'layur-perak',
    name: 'Ikan Layur Perak',
    rarity: 2,
    weightKg: [1.5, 4.0],
    basePoints: 110,
    spots: { dermaga: 4, karang: 8, muara: 4 },
    depths: { dangkal: 1, sedang: 5, dalam: 11 },
    baits: { cacing: 3, udang: 10, pelet: 8 },
    night: 1.8,
    fight: fight([0.7, 1.2], [1.0, 1.6], 0.3, 1.35, 92),
    look: { body: '#d7e6f2', belly: '#ffffff', fin: '#a9c6de', stripe: '#84a9c9', pattern: 'band', length: 1.15, height: 0.26, tail: 'ribbon' },
  },
  {
    id: 'naga-karang',
    name: 'Ikan Naga Karang',
    rarity: 3,
    weightKg: [2.0, 5.0],
    basePoints: 160,
    spots: { dermaga: 1, karang: 12, muara: 2 },
    depths: { dangkal: 1, sedang: 4, dalam: 12 },
    baits: { cacing: 1, udang: 9, pelet: 10 },
    night: 2.4,
    fight: fight([0.6, 1.1], [1.1, 1.8], 0.32, 1.5, 110),
    look: { body: '#7a4a8f', belly: '#c9a3dd', fin: '#5b3570', stripe: '#ffd166', pattern: 'spots', length: 1.2, height: 0.3, tail: 'ribbon' },
  },
  {
    id: 'arwana-bulan',
    name: 'Ikan Arwana Bulan Purnama',
    rarity: 4,
    weightKg: [3.0, 7.0],
    basePoints: 300,
    spots: { dermaga: 2, karang: 3, muara: 4 },
    depths: { dangkal: 1, sedang: 3, dalam: 12 },
    baits: { cacing: 1, udang: 4, pelet: 14 },
    night: 3.4,
    fight: fight([0.6, 1.0], [1.2, 1.9], 0.36, 1.65, 130),
    look: { body: '#ffe9a8', belly: '#fffaf0', fin: '#f5c04e', stripe: '#e39a1f', pattern: 'gold', length: 1.1, height: 0.38, tail: 'long' },
  },
];

export function rarityOf(species) {
  return RARITIES[species.rarity];
}

// nightFactor: 0 saat senja terang, 1 saat malam penuh.
export function speciesWeight(species, spotId, depthId, bait, nightFactor) {
  let w = (species.spots[spotId] ?? 1) * (species.depths[depthId] ?? 1) * (species.baits[bait.id] ?? 1);
  const nightMul = 1 + (species.night - 1) * nightFactor;
  w *= Math.max(0.15, nightMul);
  if (species.rarity >= 2) w *= bait.rareBoost;
  if (species.rarity === 0) w /= Math.sqrt(bait.rareBoost);
  return w;
}

export function pickSpecies(spotId, depthId, bait, nightFactor, rng) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    const w = speciesWeight(s, spotId, depthId, bait, nightFactor);
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeightKg(species, rng) {
  const [lo, hi] = species.weightKg;
  const t = Math.pow(rng(), 1.55);
  return lo + (hi - lo) * t;
}

export function weightRatio(species, kg) {
  const [lo, hi] = species.weightKg;
  return Math.min(1, Math.max(0, (kg - lo) / (hi - lo)));
}

export function pointsFor(species, kg) {
  return Math.round(species.basePoints * (0.7 + 0.65 * weightRatio(species, kg)));
}

export function coinsFor(points) {
  return Math.max(1, Math.round(points * 0.5));
}
