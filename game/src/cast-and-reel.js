// Logika lempar kail, menunggu gigitan, dan duel tarik ikan.
// Duelnya soal membaca ikan: tarik saat ikan tenang, kendurkan saat melawan.

import { DEPTHS, pickSpecies, rollWeightKg, weightRatio } from './fish-species.js';
import { currentBait, currentSpot, nightFactor } from './game-state.js';

export const CAST_BAR_SPEED = 95;

export function depthForPower(power) {
  if (power < 38) return DEPTHS[0];
  if (power <= 72) return DEPTHS[1];
  return DEPTHS[2];
}

export function bobberXForPower(power) {
  return 520 + power * 6.1;
}

export function startAim(state) {
  state.phase = 'aim';
  state.cast = { power: 12, dir: 1, flyTime: 0, waitTime: 0, biteIn: 0, biteWindow: 0, depth: DEPTHS[1], bobberX: 700, shadowX: 980, shadowT: 0 };
  state.fight = null;
}

export function updateAim(state, dt) {
  const cast = state.cast;
  cast.power += cast.dir * CAST_BAR_SPEED * dt;
  if (cast.power >= 100) {
    cast.power = 100;
    cast.dir = -1;
  } else if (cast.power <= 0) {
    cast.power = 0;
    cast.dir = 1;
  }
  cast.depth = depthForPower(cast.power);
  cast.bobberX = bobberXForPower(cast.power);
}

// Mengunci kekuatan lemparan. Mengembalikan false kalau umpan kosong.
export function lockCast(state, rng) {
  const bait = currentBait(state);
  if (state.baitStock[bait.id] <= 0) return false;
  state.baitStock[bait.id] -= 1;
  const cast = state.cast;
  cast.flyTime = 0;
  cast.biteIn = (1.4 + rng() * 2.6) / bait.attract;
  cast.shadowX = cast.bobberX + 260 + rng() * 160;
  cast.shadowT = 0;
  state.phase = 'fly';
  return true;
}

export function updateFly(state, dt) {
  state.cast.flyTime += dt;
  if (state.cast.flyTime >= 0.55) {
    state.phase = 'wait';
    return 'splashed';
  }
  return null;
}

// Mengembalikan 'bite' tepat saat ikan menggigit.
export function updateWait(state, dt) {
  const cast = state.cast;
  cast.waitTime += dt;
  cast.shadowT += dt;
  const approach = Math.min(1, cast.waitTime / Math.max(0.4, cast.biteIn));
  cast.shadowX = cast.bobberX + (1 - approach) * 300 + Math.sin(cast.shadowT * 2.1) * 14;
  if (cast.waitTime >= cast.biteIn) {
    cast.biteWindow = 0.85 + state.rodLevel * 0.09;
    state.phase = 'bite';
    return 'bite';
  }
  return null;
}

export function updateBite(state, dt) {
  state.cast.biteWindow -= dt;
  if (state.cast.biteWindow <= 0) {
    state.phase = 'aim';
    return 'escaped';
  }
  return null;
}

function nextFishState(fight, rng) {
  const p = fight.pattern;
  const tired = fight.stamina <= 0;
  if (fight.state === 'rest') {
    if (rng() < p.runChance && !tired) {
      fight.state = 'run';
      fight.stateTime = 0.7 + rng() * 0.7;
    } else {
      fight.state = 'surge';
      fight.stateTime = p.surge[0] + rng() * (p.surge[1] - p.surge[0]);
      if (tired) fight.stateTime *= 0.55;
    }
  } else {
    fight.state = 'rest';
    fight.stateTime = p.rest[0] + rng() * (p.rest[1] - p.rest[0]);
    if (tired) fight.stateTime *= 1.5;
  }
}

// Sentakan berhasil: ikan terpilih dan duel dimulai.
export function hookFish(state, rng) {
  const bait = currentBait(state);
  const spot = currentSpot(state);
  const species = pickSpecies(spot.id, state.cast.depth.id, bait, nightFactor(state), rng);
  const kg = rollWeightKg(species, rng);
  const ratio = weightRatio(species, kg);
  const pattern = species.fight;
  const stamina = pattern.stamina * (0.75 + ratio * 0.7);
  state.fight = {
    species,
    kg,
    pattern,
    distance: 16 + state.cast.power * 0.24,
    startDistance: 16 + state.cast.power * 0.24,
    tension: 18,
    stamina,
    maxStamina: stamina,
    state: 'surge',
    stateTime: 0.7,
    snapTime: 0,
    fishX: state.cast.bobberX,
    fishY: 560,
    wiggle: 0,
  };
  state.phase = 'reel';
  return state.fight;
}

// Satu langkah duel. holding = pemain menahan tombol tarik.
// Hasil: 'caught', 'snapped', atau null.
export function updateReel(state, dt, holding, rng) {
  const fight = state.fight;
  if (!fight) return null;
  const p = fight.pattern;
  const tired = fight.stamina <= 0;
  fight.wiggle += dt * (fight.state === 'rest' ? 5 : 11);

  fight.stateTime -= dt;
  if (fight.stateTime <= 0) nextFishState(fight, rng);

  const lineEase = 1 + state.lineLevel * 0.28;
  const reelSpeed = (6.4 + state.rodLevel * 1.1) * (tired ? 1.45 : 1);

  if (holding) {
    const gain = fight.state === 'surge' ? 34 * p.surgePower : fight.state === 'run' ? 22 * p.surgePower : 10;
    fight.tension += (gain * dt) / lineEase;
    const pull = fight.state === 'rest' ? 1 : fight.state === 'surge' ? 0.34 : 0.14;
    fight.distance -= reelSpeed * pull * dt;
    fight.stamina -= dt * (fight.state === 'rest' ? 7 : 2.2);
  } else {
    fight.tension -= 40 * dt;
    const run = fight.state === 'run' ? 3.4 * p.surgePower : fight.state === 'surge' ? 1.1 : 0.22;
    fight.distance += run * dt * (tired ? 0.4 : 1);
    fight.stamina = Math.min(fight.maxStamina, fight.stamina + dt * 1.1);
  }

  fight.tension = Math.max(0, Math.min(108, fight.tension));
  fight.distance = Math.min(fight.startDistance + 14, fight.distance);

  if (fight.tension >= 100) {
    fight.snapTime += dt;
    if (fight.snapTime > 0.3) {
      state.fight = null;
      state.phase = 'aim';
      return 'snapped';
    }
  } else {
    fight.snapTime = Math.max(0, fight.snapTime - dt * 2);
  }

  // Posisi visual ikan: makin dekat dermaga makin ke kiri dan ke permukaan.
  const closeness = 1 - fight.distance / (fight.startDistance + 14);
  fight.fishX = 1120 - closeness * 620;
  const surfacePull = fight.state === 'surge' ? -30 : 0;
  fight.fishY = 556 - closeness * 82 + Math.sin(fight.wiggle) * 7 + surfacePull;

  if (fight.distance <= 0) {
    return 'caught';
  }
  return null;
}

export function fightHint(fight) {
  if (!fight) return '';
  if (fight.tension >= 92) return 'SENAR MAU PUTUS! Lepas!';
  if (fight.stamina <= 0) return 'Ikan lelah — tarik terus!';
  if (fight.state === 'surge') return 'Ikan melawan! Kendurkan!';
  if (fight.state === 'run') return 'Ikan lari! Tahan sebentar, jangan panik.';
  return 'Ikan tenang — TARIK sekarang!';
}
