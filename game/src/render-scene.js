// Gambar latar: langit senja ke malam, air, dermaga, pemancing,
// tali pancing, pelampung, dan bentuk ikan tiap spesies.

import { nightFactor } from './game-state.js';

export const VIEW = { width: 1280, height: 720, waterY: 408, dockY: 438 };

const particles = [];
let sceneTime = 0;

export function tickScene(dt) {
  sceneTime += dt;
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

export function spawnSplash(x, y, count = 14, power = 1) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
    const v = (60 + Math.random() * 130) * power;
    particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      gravity: 340,
      life: 0.35 + Math.random() * 0.4,
      size: 1.6 + Math.random() * 2.6,
      color: 'rgba(220,240,250,0.9)',
    });
  }
}

export function spawnSparkle(x, y, count = 10, color = 'rgba(255,214,120,0.95)') {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 60,
      y: y + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 30,
      vy: -18 - Math.random() * 30,
      gravity: -12,
      life: 0.6 + Math.random() * 0.7,
      size: 1.4 + Math.random() * 2.2,
      color,
    });
  }
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1);
  const b = p(c2);
  const r = Math.round(lerp(a[0], b[0], t));
  const g = Math.round(lerp(a[1], b[1], t));
  const bl = Math.round(lerp(a[2], b[2], t));
  return `rgb(${r},${g},${bl})`;
}

function drawSky(ctx, state) {
  const n = nightFactor(state);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  grad.addColorStop(0, mixColor('#3b2a63', '#0a1026', n));
  grad.addColorStop(0.45, mixColor('#8a4a7d', '#1c2450', n));
  grad.addColorStop(0.78, mixColor('#e2703a', '#3d3468', n));
  grad.addColorStop(1, mixColor('#ffb25e', '#6a4a7a', n));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.waterY);

  // Bintang muncul saat malam.
  if (n > 0.25) {
    ctx.fillStyle = `rgba(255,255,255,${(n - 0.25) * 0.9})`;
    for (let i = 0; i < 90; i++) {
      const x = (i * 173 + 41) % VIEW.width;
      const y = (i * 97 + 23) % 300;
      const tw = 0.6 + 0.4 * Math.sin(sceneTime * 2 + i);
      ctx.globalAlpha = tw * Math.min(1, (n - 0.25) * 1.6);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // Matahari turun, bulan naik.
  const sunX = 880;
  const sunY = lerp(210, VIEW.waterY + 30, Math.min(1, n * 1.5));
  if (n < 0.75) {
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
    glow.addColorStop(0, 'rgba(255,214,140,0.85)');
    glow.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  if (n > 0.35) {
    const moonX = 1050;
    const moonY = lerp(240, 110, (n - 0.35) / 0.65);
    ctx.fillStyle = '#f4f1de';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mixColor('#8a4a7d', '#141a38', n);
    ctx.beginPath();
    ctx.arc(moonX + 10, moonY - 5, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // Awan tipis bergerak pelan.
  ctx.fillStyle = `rgba(255,190,150,${0.16 * (1 - n) + 0.05})`;
  for (let i = 0; i < 5; i++) {
    const x = ((i * 330 + sceneTime * (4 + i)) % 1450) - 120;
    const y = 60 + i * 38;
    ctx.beginPath();
    ctx.ellipse(x, y, 90, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 55, y + 5, 65, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Siluet bukit dan mercusuar di kanan.
  ctx.fillStyle = mixColor('#4a2c50', '#10142e', n);
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(0, 372);
  ctx.quadraticCurveTo(220, 330, 430, 378);
  ctx.quadraticCurveTo(700, 340, 940, 380);
  ctx.quadraticCurveTo(1130, 352, 1280, 382);
  ctx.lineTo(1280, VIEW.waterY);
  ctx.closePath();
  ctx.fill();

  const lhX = 1152;
  const lhY = 300;
  ctx.fillStyle = mixColor('#5d3556', '#151b36', n);
  ctx.fillRect(lhX - 11, lhY, 22, 82);
  ctx.fillRect(lhX - 15, lhY - 12, 30, 12);
  if (n > 0.4) {
    const sweep = Math.sin(sceneTime * 0.7) * 0.5;
    ctx.fillStyle = `rgba(255,240,180,${0.16 * n})`;
    ctx.beginPath();
    ctx.moveTo(lhX, lhY - 6);
    ctx.lineTo(lhX - 320, lhY - 6 + sweep * 90 - 26);
    ctx.lineTo(lhX - 320, lhY - 6 + sweep * 90 + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffeeb0';
    ctx.beginPath();
    ctx.arc(lhX, lhY - 6, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWater(ctx, state) {
  const n = nightFactor(state);
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.height);
  grad.addColorStop(0, mixColor('#7a4a6d', '#1d2a52', n));
  grad.addColorStop(0.18, mixColor('#4a5f86', '#16224a', n));
  grad.addColorStop(1, mixColor('#274b66', '#0b1730', n));
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.width, VIEW.height - VIEW.waterY);

  // Pantulan matahari / bulan.
  const reflX = n < 0.6 ? 880 : 1050;
  ctx.strokeStyle = n < 0.6 ? 'rgba(255,190,110,0.5)' : 'rgba(220,230,255,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = VIEW.waterY + 8 + i * 11;
    const w = 26 + i * 4 + Math.sin(sceneTime * 2.2 + i * 1.7) * 10;
    const x = reflX - w / 2 + Math.sin(sceneTime * 1.4 + i) * 7;
    ctx.globalAlpha = Math.max(0.06, 0.5 - i * 0.016);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Riak permukaan.
  ctx.strokeStyle = 'rgba(200,225,245,0.28)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row++) {
    const y = VIEW.waterY + 16 + row * 40;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 32) {
      const yy = y + Math.sin(sceneTime * 1.8 + x * 0.02 + row * 1.3) * 2.4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.globalAlpha = 0.5 - row * 0.05;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawFishShape(ctx, species, x, y, size, flip = 1, alpha = 1, silhouette = false) {
  const look = species.look;
  const len = size * look.length;
  const h = size * look.height;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;

  const bodyColor = silhouette ? '#3d4767' : look.body;
  const bellyColor = silhouette ? '#3d4767' : look.belly;
  const finColor = silhouette ? '#333c59' : look.fin;
  const stripeColor = silhouette ? '#3d4767' : look.stripe;

  // Ekor.
  ctx.fillStyle = finColor;
  ctx.beginPath();
  if (look.tail === 'fork') {
    ctx.moveTo(-len * 0.42, 0);
    ctx.lineTo(-len * 0.62, -h * 0.55);
    ctx.lineTo(-len * 0.52, 0);
    ctx.lineTo(-len * 0.62, h * 0.55);
  } else if (look.tail === 'ribbon') {
    ctx.moveTo(-len * 0.42, 0);
    ctx.quadraticCurveTo(-len * 0.66, -h * 0.2, -len * 0.72, -h * 0.42);
    ctx.quadraticCurveTo(-len * 0.58, 0, -len * 0.72, h * 0.42);
    ctx.quadraticCurveTo(-len * 0.66, h * 0.2, -len * 0.42, 0);
  } else if (look.tail === 'long') {
    ctx.moveTo(-len * 0.42, 0);
    ctx.quadraticCurveTo(-len * 0.7, -h * 0.7, -len * 0.78, -h * 0.15);
    ctx.quadraticCurveTo(-len * 0.66, h * 0.25, -len * 0.78, h * 0.6);
    ctx.quadraticCurveTo(-len * 0.62, h * 0.35, -len * 0.42, 0);
  } else {
    ctx.moveTo(-len * 0.42, 0);
    ctx.quadraticCurveTo(-len * 0.64, -h * 0.5, -len * 0.6, 0);
    ctx.quadraticCurveTo(-len * 0.64, h * 0.5, -len * 0.42, 0);
  }
  ctx.closePath();
  ctx.fill();

  // Sirip punggung.
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.05, -h * 0.78, len * 0.24, -h * 0.4);
  ctx.quadraticCurveTo(len * 0.05, -h * 0.3, -len * 0.12, -h * 0.42);
  ctx.fill();

  // Badan.
  const bodyPath = new Path2D();
  bodyPath.moveTo(-len * 0.46, 0);
  bodyPath.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.3, -h * 0.34);
  bodyPath.quadraticCurveTo(len * 0.52, -h * 0.12, len * 0.52, 0);
  bodyPath.quadraticCurveTo(len * 0.52, h * 0.12, len * 0.3, h * 0.34);
  bodyPath.quadraticCurveTo(-len * 0.1, h * 0.62, -len * 0.46, 0);
  ctx.fillStyle = bodyColor;
  ctx.fill(bodyPath);

  // Perut terang.
  ctx.save();
  ctx.clip(bodyPath);
  ctx.fillStyle = bellyColor;
  ctx.beginPath();
  ctx.ellipse(len * 0.05, h * 0.34, len * 0.42, h * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pola.
  if (!silhouette) {
    if (look.pattern === 'stripes') {
      ctx.strokeStyle = stripeColor;
      ctx.lineWidth = Math.max(2, size * 0.045);
      for (let i = 0; i < 4; i++) {
        const sx = -len * 0.25 + i * len * 0.16;
        ctx.beginPath();
        ctx.moveTo(sx, -h * 0.5);
        ctx.quadraticCurveTo(sx + len * 0.04, 0, sx, h * 0.5);
        ctx.stroke();
      }
    } else if (look.pattern === 'spots') {
      ctx.fillStyle = stripeColor;
      const spots = [[-0.2, -0.18], [0.02, -0.26], [0.18, -0.1], [-0.08, 0.05], [0.28, 0.08], [-0.3, 0.08]];
      for (const [sx, sy] of spots) {
        ctx.beginPath();
        ctx.arc(sx * len, sy * h * 1.6, Math.max(2, size * 0.05), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (look.pattern === 'band') {
      ctx.fillStyle = stripeColor;
      ctx.fillRect(len * 0.18, -h * 0.6, len * 0.09, h * 1.2);
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillRect(-len * 0.28, -h * 0.6, len * 0.06, h * 1.2);
      ctx.globalAlpha = alpha;
    } else if (look.pattern === 'gold') {
      ctx.strokeStyle = stripeColor;
      ctx.lineWidth = Math.max(1.4, size * 0.028);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.05 + i * len * 0.14, 0, h * (0.3 + i * 0.08), -1.1, 1.1);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // Sirip samping dan insang.
  ctx.fillStyle = finColor;
  ctx.beginPath();
  ctx.moveTo(len * 0.08, h * 0.08);
  ctx.quadraticCurveTo(-len * 0.04, h * 0.34, -len * 0.12, h * 0.3);
  ctx.quadraticCurveTo(len * 0.02, h * 0.16, len * 0.08, h * 0.08);
  ctx.fill();
  ctx.strokeStyle = stripeColor;
  ctx.lineWidth = Math.max(1.2, size * 0.02);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, h * 0.34, -1.2, 1.2);
  ctx.stroke();

  // Mata dan mulut. Lele punya kumis.
  if (!silhouette) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(len * 0.38, -h * 0.1, Math.max(2.4, size * 0.055), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14202c';
    ctx.beginPath();
    ctx.arc(len * 0.4, -h * 0.1, Math.max(1.4, size * 0.03), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#14202c';
    ctx.lineWidth = Math.max(1, size * 0.016);
    ctx.beginPath();
    ctx.arc(len * 0.47, h * 0.06, size * 0.045, 0.3, 2.4);
    ctx.stroke();
    if (species.id === 'lele-rawa') {
      ctx.beginPath();
      ctx.moveTo(len * 0.5, h * 0.05);
      ctx.quadraticCurveTo(len * 0.66, h * 0.12, len * 0.74, h * 0.02);
      ctx.moveTo(len * 0.5, h * 0.12);
      ctx.quadraticCurveTo(len * 0.64, h * 0.26, len * 0.7, h * 0.3);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawAmbientFish(ctx, state) {
  const n = nightFactor(state);
  ctx.fillStyle = `rgba(10,20,35,${0.35 + n * 0.2})`;
  for (let i = 0; i < 5; i++) {
    const speed = 12 + i * 4;
    const x = ((sceneTime * speed + i * 290) % 1500) - 120;
    const y = VIEW.waterY + 70 + i * 42 + Math.sin(sceneTime * 1.3 + i * 2) * 8;
    ctx.beginPath();
    ctx.ellipse(x, y, 34 + i * 5, 8 + i, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 34 - i * 5, y);
    ctx.lineTo(x - 48 - i * 5, y - 8);
    ctx.lineTo(x - 48 - i * 5, y + 8);
    ctx.closePath();
    ctx.fill();
  }
}

function drawDockAndFisher(ctx, state) {
  const n = nightFactor(state);
  const tension = state.fight ? state.fight.tension : 0;

  // Tiang dermaga.
  ctx.fillStyle = '#3a2a20';
  for (const x of [40, 150, 260, 350]) {
    ctx.fillRect(x, VIEW.dockY + 6, 14, 120);
  }
  // Papan dermaga.
  ctx.fillStyle = '#6b4a30';
  ctx.fillRect(0, VIEW.dockY, 392, 16);
  ctx.fillStyle = '#7d5839';
  ctx.fillRect(0, VIEW.dockY, 392, 5);
  ctx.strokeStyle = 'rgba(40,25,15,0.55)';
  ctx.lineWidth = 1.4;
  for (let x = 24; x < 392; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, VIEW.dockY + 2);
    ctx.lineTo(x, VIEW.dockY + 15);
    ctx.stroke();
  }

  // Lentera dermaga.
  for (const lx of [70, 330]) {
    ctx.strokeStyle = '#2c1e14';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, VIEW.dockY);
    ctx.lineTo(lx, VIEW.dockY - 58);
    ctx.stroke();
    const glow = ctx.createRadialGradient(lx, VIEW.dockY - 66, 2, lx, VIEW.dockY - 66, 52);
    glow.addColorStop(0, `rgba(255,205,110,${0.55 + n * 0.3})`);
    glow.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 54, VIEW.dockY - 120, 108, 108);
    ctx.fillStyle = '#ffca6a';
    ctx.fillRect(lx - 7, VIEW.dockY - 74, 14, 16);
    ctx.strokeStyle = '#2c1e14';
    ctx.lineWidth = 2;
    ctx.strokeRect(lx - 7, VIEW.dockY - 74, 14, 16);
  }

  // Keranjang ikan di dermaga.
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(120, VIEW.dockY - 22, 52, 22);
  ctx.fillStyle = '#a67c48';
  ctx.fillRect(120, VIEW.dockY - 22, 52, 6);
  if (state.basket.length > 0) {
    ctx.fillStyle = '#cfe3ee';
    ctx.beginPath();
    ctx.ellipse(146, VIEW.dockY - 24, 17, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pemancing siluet duduk di ujung dermaga.
  const fx = 300;
  const fy = VIEW.dockY;
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(fx, fy - 62, 13, 0, Math.PI * 2); // kepala
  ctx.fill();
  ctx.fillRect(fx - 14, fy - 76, 30, 5); // topi
  ctx.fillRect(fx - 7, fy - 50, 16, 34); // badan
  ctx.fillRect(fx - 6, fy - 18, 26, 8); // kaki menekuk
  ctx.fillRect(fx + 14, fy - 12, 8, 14);
  ctx.strokeStyle = '#241a2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(fx + 6, fy - 44);
  ctx.lineTo(fx + 34, fy - 34);
  ctx.stroke();

  // Joran melengkung mengikuti tegangan.
  const bend = tension * 0.55;
  const tipX = fx + 168 - bend * 0.35;
  const tipY = fy - 118 + bend;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fx + 30, fy - 36);
  ctx.quadraticCurveTo(fx + 110, fy - 92 + bend * 0.4, tipX, tipY);
  ctx.stroke();
  return { tipX, tipY };
}

function drawLineAndBobber(ctx, state, tip) {
  const cast = state.cast;
  if (!cast) return;
  const waterY = VIEW.waterY + 6;

  if (state.phase === 'fly') {
    const t = Math.min(1, cast.flyTime / 0.55);
    const x = tip.tipX + (cast.bobberX - tip.tipX) * t;
    const y = tip.tipY + (waterY - tip.tipY) * t - Math.sin(t * Math.PI) * 90;
    ctx.strokeStyle = 'rgba(240,248,255,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + x) / 2, Math.min(tip.tipY, y) - 26, x, y);
    ctx.stroke();
    drawBobber(ctx, x, y, 0);
    return;
  }

  if (state.phase === 'wait' || state.phase === 'bite') {
    const dip = state.phase === 'bite' ? 7 : Math.sin(sceneTime * 3.2) * 2.4;
    const bx = cast.bobberX;
    const by = waterY + dip;
    // Bayangan ikan mendekat.
    ctx.fillStyle = 'rgba(8,18,32,0.5)';
    ctx.beginPath();
    ctx.ellipse(cast.shadowX, waterY + 34, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,248,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + bx) / 2, (tip.tipY + by) / 2 + 34, bx, by);
    ctx.stroke();
    // Riak di pelampung.
    ctx.strokeStyle = 'rgba(220,240,250,0.55)';
    ctx.lineWidth = 1.4;
    const rr = 10 + Math.sin(sceneTime * 4) * 2.5 + (state.phase === 'bite' ? 7 : 0);
    ctx.beginPath();
    ctx.ellipse(bx, waterY + 2, rr, rr * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawBobber(ctx, bx, by, state.phase === 'bite' ? 1 : 0);
    return;
  }

  if (state.phase === 'reel' && state.fight) {
    const fight = state.fight;
    const tension = fight.tension;
    const lineColor = tension >= 92 ? '#ff5a4e' : tension >= 65 ? '#ffb84e' : 'rgba(240,248,255,0.9)';
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = tension >= 65 ? 2.4 : 1.7;
    const sag = 42 - tension * 0.36;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + fight.fishX) / 2, (tip.tipY + fight.fishY) / 2 + Math.max(2, sag), fight.fishX - 62, fight.fishY - 4);
    ctx.stroke();
    // Gelembung dan cipratan kecil di ikan.
    ctx.fillStyle = 'rgba(220,240,250,0.7)';
    for (let i = 0; i < 4; i++) {
      const bx = fight.fishX + Math.sin(sceneTime * 6 + i * 1.9) * 22;
      const by = fight.fishY - 14 - ((sceneTime * 26 + i * 9) % 22);
      ctx.beginPath();
      ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cahaya air di sekitar ikan supaya bentuknya terbaca jelas.
    const fishGlow = ctx.createRadialGradient(fight.fishX, fight.fishY, 6, fight.fishX, fight.fishY, 110);
    fishGlow.addColorStop(0, 'rgba(190,225,250,0.30)');
    fishGlow.addColorStop(1, 'rgba(190,225,250,0)');
    ctx.fillStyle = fishGlow;
    ctx.fillRect(fight.fishX - 115, fight.fishY - 115, 230, 230);
    ctx.strokeStyle = 'rgba(220,240,250,0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(fight.fishX, VIEW.waterY + 8, 46 + Math.sin(sceneTime * 5) * 5, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawFishShape(ctx, fight.species, fight.fishX, fight.fishY, Math.min(190, 118 + fight.kg * 13), -1, 0.98);
    return;
  }

  if (state.phase === 'aim') {
    // Tali menggantung santai dari ujung joran.
    ctx.strokeStyle = 'rgba(240,248,255,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo(tip.tipX + 26, tip.tipY + 44, tip.tipX + 18, tip.tipY + 78);
    ctx.stroke();
    drawBobber(ctx, tip.tipX + 18, tip.tipY + 80, 0);
  }
}

function drawBobber(ctx, x, y, bitten) {
  ctx.fillStyle = '#f4f7f9';
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e6453a';
  ctx.beginPath();
  ctx.arc(x, y, 7, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 1.4, y - 13, 2.8, 7);
  if (bitten) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 30px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, y - 22);
  }
}

function drawParticles(ctx) {
  for (const p of particles) {
    ctx.globalAlpha = Math.min(1, p.life * 2.4);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, state) {
  drawSky(ctx, state);
  drawWater(ctx, state);
  drawAmbientFish(ctx, state);
  const tip = drawDockAndFisher(ctx, state);
  drawLineAndBobber(ctx, state, tip);
  drawParticles(ctx);
}
