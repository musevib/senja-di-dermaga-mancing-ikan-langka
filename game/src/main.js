// Senja di Dermaga — Mancing Ikan Langka.
// Titik masuk permainan: putaran utama, mesin keadaan, dan penghubung masukan.

import { SHOP_ITEMS, addCatch, buyItem, createSession, ensureBait, sellBasket, showToast } from './game-state.js';
import { hookFish, lockCast, startAim, updateAim, updateBite, updateFly, updateReel, updateWait } from './cast-and-reel.js';
import { drawScene, spawnSparkle, spawnSplash, tickScene } from './render-scene.js';
import { drawUi, getButtons } from './render-ui.js';
import { attachInput } from './input.js';
import { makeRng, stageShot } from './shots.js';
import { isMuted, playBite, playCast, playCatch, playClick, playCoin, playReelClick, playSnap, playSplash, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? Date.now() % 2147483647);
const rng = makeRng(seed);

const state = createSession();
startAim(state);
if (shotName) stageShot(shotName, state);

let reelClickTimer = 0;
let splashTimer = 0;

function beginSession() {
  const fresh = createSession();
  Object.assign(state, fresh);
  state.screen = 'play';
  startAim(state);
  ensureBait(state);
  showToast(state, 'Pilih spot & umpan, lalu LEMPAR saat penanda di zona incaranmu.', 3.4);
}

function endSession() {
  state.screen = 'end';
  state.phase = 'aim';
  state.fight = null;
}

function openOverlay(screen) {
  state.overlayReturn = state.phase;
  state.screen = screen;
}

function closeOverlay() {
  state.screen = state.timeUp ? 'end' : 'play';
  if (state.screen === 'end') endSession();
}

function doAction() {
  if (state.screen === 'title') {
    beginSession();
    return;
  }
  if (state.screen !== 'play' || state.paused) return;
  if (state.phase === 'aim') {
    if (lockCast(state, rng)) {
      playCast();
    } else {
      showToast(state, 'Umpan itu habis. Pilih umpan lain atau beli di Toko (T).', 2.6);
      ensureBait(state);
    }
  } else if (state.phase === 'bite') {
    hookFish(state, rng);
    playSplash(true);
    spawnSplash(state.cast.bobberX, 414, 18, 1.2);
  } else if (state.phase === 'card') {
    closeCard();
  }
}

function closeCard() {
  state.lastCatch = null;
  if (state.timeUp) {
    endSession();
    return;
  }
  startAim(state);
  ensureBait(state);
}

function handleButton(id) {
  playClick();
  if (id === 'start' || id === 'again') {
    beginSession();
    return;
  }
  if (id === 'resume') {
    state.paused = false;
    return;
  }
  if (id === 'pause') {
    if (state.screen === 'play') state.paused = true;
    return;
  }
  if (id === 'mute') {
    setMuted(!isMuted());
    state.muted = isMuted();
    return;
  }
  if (id === 'album-open') {
    if (state.screen === 'play' || state.screen === 'end') openOverlay('album');
    return;
  }
  if (id === 'album-close') {
    closeOverlay();
    return;
  }
  if (id === 'shop-open') {
    if (state.screen === 'play') openOverlay('shop');
    return;
  }
  if (id === 'shop-close') {
    closeOverlay();
    return;
  }
  if (id === 'sell') {
    const value = sellBasket(state);
    if (value > 0) {
      playCoin();
      showToast(state, `Keranjang terjual: +${value} koin.`, 2.4);
    }
    return;
  }
  if (id.startsWith('buy-')) {
    const item = SHOP_ITEMS.find((s) => s.id === id.slice(4));
    if (item) {
      const result = buyItem(state, item);
      if (result.ok) playCoin();
      showToast(state, result.reason, 2.4);
    }
    return;
  }
  if (id === 'card-close') {
    closeCard();
    return;
  }
  if (id.startsWith('spot-')) {
    state.spotIndex = Number(id.slice(5));
    return;
  }
  if (id.startsWith('bait-')) {
    const index = Number(id.slice(5));
    const baitIds = ['cacing', 'udang', 'pelet'];
    if (state.baitStock[baitIds[index]] > 0) state.baitIndex = index;
    return;
  }
  if (id === 'action') {
    doAction();
  }
}

const input = attachInput(canvas, {
  onPress(x, y) {
    const buttons = getButtons(state);
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (!b.disabled) handleButton(b.id);
        return;
      }
    }
    // Klik di area air juga berarti aksi konteks (lempar / sentak).
    if (state.screen === 'play' && !state.paused && (state.phase === 'aim' || state.phase === 'bite')) {
      doAction();
    }
  },
  onRelease() {},
  onActionKey() {
    doAction();
  },
  onKey(code) {
    if (code === 'Digit1') state.spotIndex = 0;
    else if (code === 'Digit2') state.spotIndex = 1;
    else if (code === 'Digit3') state.spotIndex = 2;
    else if (code === 'KeyQ') handleButton('bait-0');
    else if (code === 'KeyW') handleButton('bait-1');
    else if (code === 'KeyE') handleButton('bait-2');
    else if (code === 'KeyB') {
      if (state.screen === 'album') closeOverlay();
      else if (state.screen === 'play') openOverlay('album');
    } else if (code === 'KeyT') {
      if (state.screen === 'shop') closeOverlay();
      else if (state.screen === 'play') openOverlay('shop');
    } else if (code === 'KeyM') handleButton('mute');
    else if (code === 'KeyP' || code === 'Escape') {
      if (state.screen === 'album' || state.screen === 'shop') closeOverlay();
      else if (state.screen === 'play') state.paused = !state.paused;
    } else if (code === 'Enter') {
      if (state.screen === 'title' || state.screen === 'end') beginSession();
      else if (state.phase === 'card') closeCard();
    }
  },
});

function updatePlay(dt) {
  state.elapsed += dt;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) state.timeUp = true;

  if (state.phase === 'aim') {
    updateAim(state, dt);
    if (state.timeUp) endSession();
  } else if (state.phase === 'fly') {
    if (updateFly(state, dt) === 'splashed') {
      playSplash(false);
      spawnSplash(state.cast.bobberX, 414, 12, 0.8);
    }
  } else if (state.phase === 'wait') {
    if (updateWait(state, dt) === 'bite') {
      playBite();
      spawnSplash(state.cast.bobberX, 414, 10, 0.9);
    }
  } else if (state.phase === 'bite') {
    if (updateBite(state, dt) === 'escaped') {
      showToast(state, 'Ikan lepas… sentak lebih cepat saat pelampung tenggelam!', 2.6);
      startAim(state);
      ensureBait(state);
    }
  } else if (state.phase === 'reel') {
    const holding = input.isHolding();
    if (holding) {
      reelClickTimer -= dt;
      if (reelClickTimer <= 0) {
        playReelClick();
        reelClickTimer = 0.14;
      }
    }
    splashTimer -= dt;
    if (state.fight && state.fight.state === 'surge' && splashTimer <= 0) {
      spawnSplash(state.fight.fishX, 420, 6, 0.7);
      splashTimer = 0.3;
    }
    const result = updateReel(state, dt, holding, rng);
    if (result === 'caught') {
      const fight = state.fight;
      const caught = addCatch(state, fight.species, fight.kg);
      state.fight = null;
      state.phase = 'card';
      playCatch(fight.species.rarity);
      playSplash(true);
      spawnSplash(430, 420, 22, 1.3);
      spawnSparkle(640, 260, caught.isNew ? 18 : 8);
    } else if (result === 'snapped') {
      playSnap();
      showToast(state, 'Senar putus! Kendurkan saat ikan melawan, dan naikkan Senar Kuat di Toko.', 3);
      startAim(state);
      ensureBait(state);
    }
  }
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  tickScene(dt);
  if (state.toastTime > 0) state.toastTime -= dt;

  if (!shotName && state.screen === 'play' && !state.paused) {
    if (state.phase !== 'card') updatePlay(dt);
    else {
      state.elapsed += 0; // Kartu ikan: waktu berhenti sebentar.
    }
  }

  drawScene(ctx, state);
  drawUi(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Pegangan kecil untuk pengujian otomatis di peramban.
window.__senja = { state, beginSession, doAction, handleButton, closeCard };
