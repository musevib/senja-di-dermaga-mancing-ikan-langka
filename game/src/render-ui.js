// Antarmuka: HUD, tombol, bar lemparan, meter tegangan,
// kartu ikan, album, toko, layar judul, dan layar akhir.

import { BAITS, SPECIES, SPOTS, rarityOf } from './fish-species.js';
import {
  SHOP_ITEMS, basketValue, currentBait, currentSpot, formatClock, formatKg,
  phaseLabel, shopCost, speciesDiscovered, titleForScore,
} from './game-state.js';
import { fightHint } from './cast-and-reel.js';
import { drawFishShape } from './render-scene.js';

const FONT = '"Segoe UI", Arial, Helvetica, sans-serif';

function panel(ctx, x, y, w, h, fill = 'rgba(16,18,34,0.88)', stroke = 'rgba(255,205,130,0.35)') {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = '#f5efe4', align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawButton(ctx, b) {
  const fill = b.disabled ? 'rgba(70,74,92,0.85)' : b.active ? '#e2703a' : b.primary ? '#e2703a' : 'rgba(38,44,72,0.92)';
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = b.active || b.primary ? '#ffd9a0' : 'rgba(255,255,255,0.22)';
  ctx.lineWidth = b.active ? 2.4 : 1.4;
  ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 - (b.sub ? 8 : 0), b.size ?? 17, b.disabled ? '#9aa0b4' : '#fff7ea', 'center');
  if (b.sub) text(ctx, b.sub, b.x + b.w / 2, b.y + b.h / 2 + 13, 12.5, b.disabled ? '#7d8499' : '#ffe3b3', 'center', 'normal');
}

export function getButtons(state) {
  const buttons = [];
  if (state.screen === 'title') {
    buttons.push({ id: 'start', x: 490, y: 470, w: 300, h: 64, label: 'MULAI MANCING', primary: true, size: 24 });
    return buttons;
  }
  if (state.screen === 'end') {
    buttons.push({ id: 'again', x: 400, y: 590, w: 220, h: 56, label: 'MAIN LAGI', primary: true, size: 20 });
    buttons.push({ id: 'album-open', x: 660, y: 590, w: 220, h: 56, label: 'LIHAT ALBUM', size: 20 });
    return buttons;
  }
  if (state.paused) {
    buttons.push({ id: 'resume', x: 520, y: 380, w: 240, h: 56, label: 'LANJUT', primary: true, size: 20 });
    return buttons;
  }
  if (state.screen === 'album') {
    buttons.push({ id: 'album-close', x: 1010, y: 96, w: 130, h: 44, label: 'TUTUP', size: 17 });
    return buttons;
  }
  if (state.screen === 'shop') {
    buttons.push({ id: 'shop-close', x: 1010, y: 96, w: 130, h: 44, label: 'TUTUP', size: 17 });
    buttons.push({ id: 'sell', x: 850, y: 158, w: 290, h: 52, label: `JUAL KERANJANG (+${basketValue(state)} koin)`, primary: basketValue(state) > 0, disabled: basketValue(state) <= 0, size: 16 });
    SHOP_ITEMS.forEach((item, i) => {
      const cost = shopCost(state, item);
      buttons.push({
        id: `buy-${item.id}`,
        x: 850, y: 232 + i * 74, w: 290, h: 56,
        label: cost === null ? 'LEVEL MAKS' : `BELI — ${cost} koin`,
        disabled: cost === null || state.coins < cost,
        size: 16,
      });
    });
    return buttons;
  }

  // Layar main.
  buttons.push({ id: 'album-open', x: 940, y: 12, w: 100, h: 42, label: 'Album', size: 16 });
  buttons.push({ id: 'shop-open', x: 1050, y: 12, w: 100, h: 42, label: 'Toko', size: 16 });
  buttons.push({ id: 'mute', x: 1160, y: 12, w: 52, h: 42, label: state.muted ? 'Mati' : 'Suara', size: 13 });
  buttons.push({ id: 'pause', x: 1222, y: 12, w: 46, h: 42, label: 'II', size: 16 });

  if (state.phase === 'card') {
    buttons.push({ id: 'card-close', x: 490, y: 548, w: 300, h: 58, label: 'LANJUT MANCING', primary: true, size: 20 });
    return buttons;
  }

  if (state.phase === 'aim') {
    SPOTS.forEach((spot, i) => {
      buttons.push({ id: `spot-${i}`, x: 24 + i * 158, y: 618, w: 148, h: 52, label: spot.name, sub: spot.note, active: state.spotIndex === i, size: 15 });
    });
    BAITS.forEach((bait, i) => {
      buttons.push({
        id: `bait-${i}`, x: 24 + i * 158, y: 546, w: 148, h: 56,
        label: bait.name.replace('Umpan ', ''),
        sub: `stok ${state.baitStock[bait.id]}`,
        active: state.baitIndex === i,
        disabled: state.baitStock[bait.id] <= 0,
        size: 16,
      });
    });
    buttons.push({ id: 'action', x: 1010, y: 546, w: 246, h: 124, label: 'LEMPAR!', sub: 'Klik / Spasi', primary: true, size: 28 });
  } else if (state.phase === 'bite') {
    buttons.push({ id: 'action', x: 1010, y: 546, w: 246, h: 124, label: 'SENTAK!', sub: 'Klik / Spasi', primary: true, size: 30 });
  } else if (state.phase === 'reel') {
    buttons.push({ id: 'action', x: 1010, y: 546, w: 246, h: 124, label: 'TAHAN = TARIK', sub: 'Lepas saat ikan melawan', size: 21 });
  }
  return buttons;
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(12,14,30,0.85)';
  ctx.fillRect(0, 0, 1280, 80);
  ctx.fillStyle = 'rgba(255,180,100,0.5)';
  ctx.fillRect(0, 80, 1280, 2);

  text(ctx, 'SENJA DI DERMAGA', 22, 26, 17, '#ffd9a0');
  text(ctx, `${currentSpot(state).name} • ${phaseLabel(state)}`, 22, 52, 13.5, '#cbb8e8', 'left', 'normal');

  const stats = [
    ['POIN', String(state.points), '#ffd166'],
    ['KOIN', String(state.coins), '#ffe9a8'],
    ['TERTANGKAP', String(state.caughtCount), '#a8e6ff'],
    ['WAKTU', formatClock(state.timeLeft), state.timeLeft <= 20 ? '#ff8a7a' : '#ffffff'],
  ];
  stats.forEach(([label, value, color], i) => {
    const x = 330 + i * 148;
    text(ctx, label, x, 21, 12, '#9fb4d8');
    text(ctx, value, x, 46, 26, color);
  });

  const bait = currentBait(state);
  text(ctx, `Umpan aktif: ${bait.name} (stok ${state.baitStock[bait.id]})`, 330, 69, 12, '#8fa3c8', 'left', 'normal');
  text(ctx, `Senar Lv${state.lineLevel} • Joran Lv${state.rodLevel}`, 640, 69, 12, '#8fa3c8', 'left', 'normal');
}

function drawCastBar(ctx, state) {
  const x = 510;
  const y = 566;
  const w = 460;
  const h = 30;
  panel(ctx, x - 16, y - 44, w + 32, 128, 'rgba(16,18,34,0.78)');
  text(ctx, 'KEKUATAN LEMPARAN — klik saat penanda di zona incaranmu', x + w / 2, y - 22, 14.5, '#ffe3b3', 'center');

  const zones = [
    { to: 0.38, color: '#5db7d6', label: 'DANGKAL' },
    { to: 0.72, color: '#3e7fc4', label: 'SEDANG' },
    { to: 1.0, color: '#5b4a9e', label: 'DALAM' },
  ];
  let from = 0;
  for (const zone of zones) {
    ctx.fillStyle = zone.color;
    ctx.beginPath();
    ctx.roundRect(x + from * w, y, (zone.to - from) * w, h, 6);
    ctx.fill();
    text(ctx, zone.label, x + ((from + zone.to) / 2) * w, y + h + 16, 13, '#dbeafe', 'center');
    from = zone.to;
  }
  const markerX = x + (state.cast.power / 100) * w;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(markerX, y - 8);
  ctx.lineTo(markerX - 8, y - 20);
  ctx.lineTo(markerX + 8, y - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(markerX - 2, y - 4, 4, h + 8);
  text(ctx, `${state.cast.depth.label} • ${Math.round(state.cast.power)}%`, x + w / 2, y + h + 36, 15, '#ffffff', 'center');
}

function drawReelMeter(ctx, state) {
  const fight = state.fight;
  if (!fight) return;
  const x = 330;
  const y = 598;
  const w = 620;
  panel(ctx, x - 18, y - 58, w + 36, 152, 'rgba(16,18,34,0.85)');

  const hint = fightHint(fight);
  const hintColor = fight.tension >= 92 ? '#ff8a7a' : fight.state === 'surge' ? '#ffb84e' : fight.stamina <= 0 ? '#a8ffc4' : '#ffe9a8';
  text(ctx, hint, x + w / 2, y - 32, 23, hintColor, 'center');

  text(ctx, 'TEGANGAN SENAR', x, y - 6, 13, '#9fb4d8');
  text(ctx, `Jarak ikan ${fight.distance.toFixed(1)} m`, x + w, y - 6, 15, '#ffffff', 'right');

  const barY = y + 8;
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#4ecf7a');
  grad.addColorStop(0.62, '#ffd166');
  grad.addColorStop(0.85, '#ff9a4e');
  grad.addColorStop(1, '#ff5a4e');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(x, barY, w, 24, 8);
  ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, barY, (Math.min(100, fight.tension) / 100) * w, 24, 8);
  ctx.fill();
  ctx.strokeStyle = '#ff5a4e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.92, barY - 4);
  ctx.lineTo(x + w * 0.92, barY + 28);
  ctx.stroke();
  text(ctx, 'PUTUS', x + w * 0.92, barY + 42, 11, '#ff8a7a', 'center');

  const stamY = barY + 52;
  text(ctx, 'Tenaga ikan', x, stamY + 6, 12.5, '#9fb4d8');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(x + 110, stamY, w - 110, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#6db7ff';
  ctx.beginPath();
  ctx.roundRect(x + 110, stamY, Math.max(0, fight.stamina / fight.maxStamina) * (w - 110), 12, 6);
  ctx.fill();
}

function drawBitePrompt(ctx, state) {
  const t = state.cast.biteWindow;
  const pulse = 1 + Math.sin(performance.now() / 60) * 0.05;
  ctx.save();
  ctx.translate(640, 250);
  ctx.scale(pulse, pulse);
  text(ctx, 'SENTAK!', 0, 0, 64, '#ffd166', 'center');
  ctx.restore();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(640, 250, 84, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, t / 0.85));
  ctx.stroke();
  text(ctx, 'Klik / Spasi sekarang!', 640, 352, 20, '#ffffff', 'center');
}

function drawCatchCard(ctx, state) {
  const caught = state.lastCatch;
  if (!caught) return;
  const species = SPECIES.find((s) => s.id === caught.speciesId);
  const rarity = rarityOf(species);
  ctx.fillStyle = 'rgba(8,10,24,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 340, 120, 600, 470, 'rgba(20,22,44,0.96)', rarity.color);

  text(ctx, 'IKAN TERTANGKAP!', 640, 158, 24, '#ffe3b3', 'center');
  if (caught.isNew) {
    ctx.fillStyle = '#e2703a';
    ctx.beginPath();
    ctx.roundRect(806, 138, 108, 34, 9);
    ctx.fill();
    text(ctx, 'BARU!', 860, 155, 17, '#ffffff', 'center');
  }

  const size = Math.min(300, 170 + caught.kg * 26);
  const glow = ctx.createRadialGradient(640, 272, 10, 640, 272, 190);
  glow.addColorStop(0, rarity.glow + '55');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(440, 90, 400, 360);
  drawFishShape(ctx, species, 640, 272, size, 1, 1);

  text(ctx, species.name, 640, 378, 31, '#ffffff', 'center');
  ctx.fillStyle = rarity.color;
  ctx.beginPath();
  ctx.roundRect(552, 398, 176, 30, 15);
  ctx.fill();
  text(ctx, rarity.label.toUpperCase(), 640, 413, 15, '#1c1c28', 'center');

  text(ctx, `Berat ${formatKg(caught.kg)}`, 500, 462, 21, '#a8e6ff', 'center');
  text(ctx, `+${caught.points} poin`, 640, 462, 23, '#ffd166', 'center');
  text(ctx, `Nilai ${caught.coins} koin`, 780, 462, 21, '#ffe9a8', 'center');
  text(ctx, 'Masuk keranjang — jual di Toko untuk koin.', 640, 498, 14.5, '#b9c4de', 'center', 'normal');
}

function drawAlbum(ctx, state) {
  ctx.fillStyle = 'rgba(8,10,24,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 90, 78, 1100, 570, 'rgba(18,20,40,0.97)');
  text(ctx, 'ALBUM & CATATAN TANGKAPAN', 124, 118, 26, '#ffd9a0');
  text(ctx, `Spesies ditemukan ${speciesDiscovered(state)}/12`, 124, 146, 15, '#b9c4de', 'left', 'normal');

  SPECIES.forEach((species, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 124 + col * 232;
    const y = 168 + row * 112;
    const entry = state.album[species.id];
    const rarity = rarityOf(species);
    panel(ctx, x, y, 220, 100, entry ? 'rgba(34,40,72,0.95)' : 'rgba(24,26,44,0.9)', entry ? rarity.color : 'rgba(255,255,255,0.14)');
    drawFishShape(ctx, species, x + 50, y + 46, 76, 1, entry ? 1 : 0.95, !entry);
    text(ctx, entry ? species.name.replace('Ikan ', '') : '???', x + 100, y + 28, 13.5, entry ? '#ffffff' : '#7d8499');
    if (entry) {
      text(ctx, `${rarity.label} • x${entry.count}`, x + 100, y + 50, 12, rarity.color, 'left', 'normal');
      text(ctx, `Terberat ${formatKg(entry.heaviestKg)}`, x + 100, y + 70, 12, '#b9c4de', 'left', 'normal');
    } else {
      text(ctx, 'Belum tertangkap', x + 100, y + 52, 12, '#7d8499', 'left', 'normal');
    }
  });

  const rx = 848;
  text(ctx, 'HASIL HARI INI', rx, 178, 17, '#ffd9a0');
  const lines = [
    ['Poin total', String(state.points)],
    ['Koin di kantong', String(state.coins)],
    ['Koin dari penjualan', String(state.coinsEarned)],
    ['Ikan tertangkap', String(state.caughtCount)],
    ['Nilai keranjang', `${basketValue(state)} koin`],
  ];
  lines.forEach(([label, value], i) => {
    text(ctx, label, rx, 208 + i * 26, 14.5, '#b9c4de', 'left', 'normal');
    text(ctx, value, rx + 292, 208 + i * 26, 15.5, '#ffffff', 'right');
  });
  if (state.heaviest) {
    const heavy = SPECIES.find((s) => s.id === state.heaviest.speciesId);
    text(ctx, 'Ikan terberat:', rx, 348, 14.5, '#b9c4de', 'left', 'normal');
    text(ctx, `${heavy.name} — ${formatKg(state.heaviest.kg)}`, rx, 372, 15.5, '#ffd166');
  }
  text(ctx, 'Tangkapan terakhir:', rx, 412, 14.5, '#b9c4de', 'left', 'normal');
  state.log.slice(0, 7).forEach((entry, i) => {
    const species = SPECIES.find((s) => s.id === entry.speciesId);
    text(ctx, `${species.name} • ${formatKg(entry.kg)} • +${entry.points}`, rx, 438 + i * 24, 13.5, '#e8ecf6', 'left', 'normal');
  });
  if (state.log.length === 0) text(ctx, 'Belum ada tangkapan. Ayo lempar kail!', rx, 438, 13.5, '#7d8499', 'left', 'normal');
}

function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(8,10,24,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 90, 78, 1100, 570, 'rgba(18,20,40,0.97)');
  text(ctx, 'TOKO DERMAGA', 124, 118, 26, '#ffd9a0');
  text(ctx, `Koinmu: ${state.coins} • Keranjang: ${state.basket.length} ikan (${basketValue(state)} koin)`, 124, 146, 15.5, '#ffe9a8', 'left', 'normal');

  text(ctx, 'BELI UMPAN & PERLENGKAPAN', 124, 196, 15, '#9fb4d8');
  SHOP_ITEMS.forEach((item, i) => {
    const y = 232 + i * 74;
    let suffix = '';
    if (item.kind === 'bait') suffix = ` — stok ${state.baitStock[item.baitId]}`;
    if (item.kind === 'line') suffix = ` — Level ${state.lineLevel}/3`;
    if (item.kind === 'rod') suffix = ` — Level ${state.rodLevel}/3`;
    text(ctx, item.name + suffix, 124, y + 14, 17, '#ffffff');
    text(ctx, item.note, 124, y + 37, 13, '#8fa3c8', 'left', 'normal');
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.moveTo(124, y + 56);
    ctx.lineTo(820, y + 56);
    ctx.stroke();
  });
  text(ctx, 'Jual ikan dari keranjang untuk koin, lalu naikkan perlengkapanmu.', 124, 612, 14, '#b9c4de', 'left', 'normal');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,8,26,0.42)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'SENJA DI DERMAGA', 640, 128, 58, '#ffd9a0', 'center');
  text(ctx, 'Mancing Ikan Langka', 640, 176, 30, '#ffb25e', 'center');
  text(ctx, 'Sesi 3 menit dari senja ke malam • 12 spesies • ikan langka muncul saat malam', 640, 214, 17, '#e8ecf6', 'center', 'normal');

  panel(ctx, 330, 246, 620, 196, 'rgba(16,18,34,0.88)');
  const how = [
    ['1. LEMPAR', 'Klik / Spasi saat penanda di zona kedalaman incaranmu.'],
    ['2. SENTAK', 'Pelampung tenggelam? Sentak cepat sebelum ikan lepas.'],
    ['3. TARIK', 'Tahan untuk menarik, lepas saat ikan melawan. Baca meter tegangan!'],
    ['4. JUAL & NAIK LEVEL', 'Jual ikan di Toko, beli umpan dan perlengkapan lebih kuat.'],
  ];
  how.forEach(([head, body], i) => {
    text(ctx, head, 362, 280 + i * 42, 16, '#ffd166');
    text(ctx, body, 362, 300 + i * 42, 14, '#dbe4f5', 'left', 'normal');
  });
  text(ctx, 'Spot: Dermaga Kayu • Karang Senja • Muara Lampu — tiap spot ikan dan tantangannya beda.', 640, 568, 15, '#cbb8e8', 'center', 'normal');
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(8,10,24,0.5)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 270, 84, 740, 560, 'rgba(18,20,40,0.97)', '#ffd9a0');
  text(ctx, 'MALAM SELESAI', 640, 132, 34, '#ffd9a0', 'center');
  text(ctx, titleForScore(state.points), 640, 170, 24, '#ffb25e', 'center');

  if (state.heaviest) {
    const heavy = SPECIES.find((s) => s.id === state.heaviest.speciesId);
    drawFishShape(ctx, heavy, 640, 252, Math.min(280, 160 + state.heaviest.kg * 24), 1, 1);
    text(ctx, `Ikan terberat: ${heavy.name} — ${formatKg(state.heaviest.kg)}`, 640, 330, 18, '#ffffff', 'center');
  } else {
    text(ctx, 'Belum ada ikan tertangkap malam ini.', 640, 250, 19, '#b9c4de', 'center', 'normal');
  }

  const stats = [
    ['Poin akhir', String(state.points)],
    ['Ikan tertangkap', String(state.caughtCount)],
    ['Spesies ditemukan', `${speciesDiscovered(state)}/12`],
    ['Koin dari penjualan', String(state.coinsEarned)],
    ['Koin tersisa', String(state.coins)],
  ];
  stats.forEach(([label, value], i) => {
    const y = 378 + i * 34;
    text(ctx, label, 420, y, 17, '#b9c4de', 'left', 'normal');
    text(ctx, value, 860, y, 19, '#ffffff', 'right');
  });
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(8,10,24,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 440, 250, 400, 210, 'rgba(18,20,40,0.97)');
  text(ctx, 'JEDA', 640, 312, 34, '#ffd9a0', 'center');
  text(ctx, 'Waktu berhenti. Ikan-ikan menunggu.', 640, 348, 15, '#b9c4de', 'center', 'normal');
}

function drawToast(ctx, state) {
  if (!state.toast || state.toastTime <= 0) return;
  const w = Math.min(760, 40 + state.toast.length * 9.4);
  panel(ctx, 640 - w / 2, 84, w, 46, 'rgba(24,26,48,0.94)', '#ffd9a0');
  text(ctx, state.toast, 640, 107, 16.5, '#fff3d6', 'center');
}

export function drawUi(ctx, state) {
  if (state.screen === 'title') {
    drawTitle(ctx, state);
  } else {
    drawHud(ctx, state);
    if (state.screen === 'play') {
      if (state.phase === 'aim') {
        panel(ctx, 8, 530, 500, 182, 'rgba(16,18,34,0.72)');
        text(ctx, 'UMPAN (Q/W/E)', 24, 538, 12, '#9fb4d8');
        text(ctx, 'SPOT (1/2/3)', 24, 610, 12, '#9fb4d8');
        drawCastBar(ctx, state);
      }
      if (state.phase === 'wait') {
        text(ctx, 'Menunggu gigitan… perhatikan pelampung.', 640, 520, 19, '#e8f4ff', 'center');
      }
      if (state.phase === 'bite') drawBitePrompt(ctx, state);
      if (state.phase === 'reel') drawReelMeter(ctx, state);
      if (state.phase === 'card') drawCatchCard(ctx, state);
    }
    if (state.screen === 'album') drawAlbum(ctx, state);
    if (state.screen === 'shop') drawShop(ctx, state);
    if (state.screen === 'end') drawEnd(ctx, state);
    if (state.paused) drawPause(ctx);
  }
  drawToast(ctx, state);
  for (const b of getButtons(state)) drawButton(ctx, b);
}
