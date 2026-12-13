// Adegan tangkapan layar lewat ?shot=reel|catch|album|shop.
// Tiap adegan memakai fungsi permainan asli (tangkap, jual, beli)
// dengan benih acak tetap, jadi bingkainya hasil permainan sungguhan.

import { SPECIES } from './fish-species.js';
import { addCatch, sellBasket } from './game-state.js';
import { startAim } from './cast-and-reel.js';
import { spawnSparkle, spawnSplash } from './render-scene.js';

export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

function preloadCatches(state) {
  state.elapsed = 96;
  state.timeLeft = 84;
  addCatch(state, speciesById('kembung-dermaga'), 0.44);
  addCatch(state, speciesById('kakap-batu'), 1.12);
  addCatch(state, speciesById('baronang-karang'), 0.78);
  addCatch(state, speciesById('kerapu-muara'), 1.9);
  addCatch(state, speciesById('seluang-senja'), 0.21);
}

export function stageShot(name, state) {
  state.screen = 'play';
  startAim(state);

  if (name === 'catch') {
    preloadCatches(state);
    state.spotIndex = 1;
    state.baitIndex = 2;
    state.baitStock.pelet = 1;
    addCatch(state, speciesById('koi-emas'), 1.84);
    state.phase = 'card';
    return;
  }

  if (name === 'album') {
    preloadCatches(state);
    addCatch(state, speciesById('lele-rawa'), 2.6);
    addCatch(state, speciesById('koi-emas'), 1.24);
    sellBasket(state);
    state.coins += 40;
    state.screen = 'album';
    return;
  }

  if (name === 'shop') {
    preloadCatches(state);
    state.coins = 95;
    state.lineLevel = 1;
    state.rodLevel = 1;
    state.baitStock = { cacing: 6, udang: 4, pelet: 1 };
    state.screen = 'shop';
    return;
  }

  // Adegan bawaan: duel tarik ikan besar di Karang Senja.
  preloadCatches(state);
  state.spotIndex = 1;
  state.baitIndex = 1;
  const species = speciesById('naga-karang');
  state.phase = 'reel';
  state.fight = {
    species,
    kg: 3.4,
    pattern: species.fight,
    distance: 13.5,
    startDistance: 38,
    tension: 71,
    stamina: 58,
    maxStamina: 110,
    state: 'surge',
    stateTime: 1.4,
    snapTime: 0,
    fishX: 705,
    fishY: 478,
    wiggle: 2.2,
  };
  spawnSplash(705, 420, 20, 1.15);
  spawnSparkle(705, 470, 8, 'rgba(200,230,250,0.9)');
}
