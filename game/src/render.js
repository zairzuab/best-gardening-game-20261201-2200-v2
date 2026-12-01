// Sunpetal Hollow — canvas rendering. One draw per animation frame:
// sky and grass, top bar, season calendar, the twelve beds with their
// crops, the gardener panel, the message bar, the seed pouch and the
// harvest basket, and the year-over overlay. All art is drawn, no images.

import {
  BED_GAP_X, BED_GAP_Y, BED_H, BED_W, CANVAS_H, CANVAS_W, CROPS,
  SEASONS, bedRect, cropById, seasonOf, sellValue,
} from './config.js';
import { basketValue, isReady, liveScore, neededDays, stageLabel } from './world.js';

const TOP_BAR = '#2b2118';
const GOLD = '#ffd23f';
const PANEL = 'rgba(255,255,255,0.88)';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, colour, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// ---------------------------------------------------------------- crop art

/** A leaf: a small ellipse rotated around its stem point. */
function leaf(ctx, x, y, angle, length, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(length / 2, 0, length / 2, length / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The plant itself, drawn around a centre point with its base on the soil. */
function drawCrop(ctx, cx, baseY, crop, growth, need, time, size) {
  const s = size / 64;
  if (growth <= 0) {
    // Seeds: three pale dots resting in the soil.
    ctx.fillStyle = '#e8dcc3';
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY - 3 * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const sway = Math.sin(time / 700 + cx) * 2 * s;
  const stemTop = baseY - (growth >= need ? 46 : growth < need / 2 ? 16 : 30) * s;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3.5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway * 0.4, (baseY + stemTop) / 2, cx + sway, stemTop);
  ctx.stroke();
  if (growth < need / 2) {
    // Sprout: a short stem with two leaves.
    leaf(ctx, cx, baseY - 9 * s, -0.7, 14 * s, crop.leaf);
    leaf(ctx, cx, baseY - 12 * s, 0.7, 14 * s, crop.leaf);
    return;
  }
  leaf(ctx, cx - 2 * s, baseY - 18 * s, -0.8, 20 * s, crop.leaf);
  leaf(ctx, cx + 3 * s, baseY - 26 * s, 0.8, 20 * s, crop.leaf);
  if (growth < need) {
    // Growing: one small bud in the crop's colour.
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(cx + sway, stemTop - 2 * s, 6 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Ready: three round fruits with a faint dark outline, plus sparkles.
  for (const [dx, dy, r] of [[-11, -4, 8], [10, -8, 8], [0, -18, 9]]) {
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(cx + sway + dx * s, stemTop + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,33,24,0.35)';
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();
  }
  const twinkle = 0.5 + 0.5 * Math.sin(time / 300 + cx);
  ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.55 * twinkle})`;
  for (const [dx, dy] of [[-18, -24], [16, -28]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * s, stemTop + dy * s, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------------------------------------------------------------- the beds

function drawBed(ctx, garden, ui, index, time) {
  const plot = garden.plots[index];
  const r = bedRect(index);
  const wet = plot.water >= 50;
  ctx.fillStyle = wet ? '#6b4a2f' : '#8a6844';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  // Inner soil, bottom 34px reserved for the label strip.
  ctx.fillStyle = wet ? '#5a3c24' : '#77573a';
  roundRect(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 42, 6);
  ctx.fill();
  // Three furrow lines across the inner soil.
  ctx.strokeStyle = 'rgba(43,33,24,0.25)';
  ctx.lineWidth = 2;
  for (const fy of [r.y + 34, r.y + 58, r.y + 82]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 14, fy);
    ctx.lineTo(r.x + r.w - 14, fy);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const soilBase = r.y + r.h - 40;
  if (!plot.crop) {
    text(ctx, 'Empty bed — plant a seed', cx, r.y + 58, '14px sans-serif', '#f3e7cf', 'center');
    text(ctx, 'click with a seed selected', cx, r.y + 78, '12px sans-serif', '#d9c8a8', 'center');
  } else {
    const crop = cropById(plot.crop);
    const need = neededDays(crop, plot.plantedSeason);
    const ready = isReady(plot);
    drawCrop(ctx, cx, soilBase, crop, plot.growth, need, time, ready ? 78 : 64);
    const label = ready ? `${crop.short} — READY!` : `${crop.short} · ${stageLabel(plot)}`;
    ctx.fillStyle = ready ? '#fff3b0' : 'rgba(255,255,255,0.85)';
    roundRect(ctx, r.x + 14, r.y + r.h - 32, r.w - 28, 24, 6);
    ctx.fill();
    text(ctx, label, cx, r.y + r.h - 15, 'bold 13px sans-serif', '#2b2118', 'center');
    if (ready) {
      ctx.fillStyle = '#2f9e44';
      roundRect(ctx, cx - 34, r.y + 4, 68, 20, 10);
      ctx.fill();
      text(ctx, 'PICK ME', cx, r.y + 19, 'bold 11px sans-serif', '#ffffff', 'center');
    }
  }
  if (plot.weed) text(ctx, '🌿', r.x + r.w - 16, r.y + 24, '18px sans-serif', '#ffffff', 'center');
  // Water gauge along the bed bottom.
  ctx.fillStyle = 'rgba(43,33,24,0.55)';
  roundRect(ctx, r.x + 12, r.y + r.h - 8, r.w - 24, 8, 4);
  ctx.fill();
  if (plot.water > 0) {
    ctx.fillStyle = wet ? '#3aa7e8' : '#9db8c8';
    roundRect(ctx, r.x + 12, r.y + r.h - 8, (r.w - 24) * (plot.water / 100), 8, 4);
    ctx.fill();
  }
  if (ui.hovered === index) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- the gardener

function drawGardener(ctx, garden, ui, time) {
  const cx = 1080;
  const top = 210;
  // Body and arms.
  ctx.fillStyle = '#3f8f4f';
  roundRect(ctx, cx - 34, top + 52, 68, 74, 16);
  ctx.fill();
  ctx.strokeStyle = '#3f8f4f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 30, top + 66);
  ctx.lineTo(cx - 52, top + 104);
  ctx.moveTo(cx + 30, top + 66);
  ctx.lineTo(cx + 56, top + 96);
  ctx.stroke();
  // Face, hat, eyes and smile.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(cx, top + 26, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(cx, top + 6, 40, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.arc(cx, top + 2, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(cx - 9, top + 24, 2.6, 0, Math.PI * 2);
  ctx.arc(cx + 9, top + 24, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, top + 32, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // The watering can in the right hand; it tilts and drips when selected.
  const can = ui.tool === 'can';
  const canX = cx + 56;
  const canY = top + 96;
  ctx.save();
  ctx.translate(canX, canY);
  ctx.rotate(can ? -0.35 : -0.08);
  ctx.fillStyle = '#3a7bd5';
  roundRect(ctx, -14, -12, 30, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#2f6ab8';
  ctx.fillRect(-14, -16, 30, 6);
  ctx.strokeStyle = '#2f6ab8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.lineTo(30, 2);
  ctx.stroke();
  ctx.restore();
  if (can) {
    const drop = (time / 14) % 46;
    ctx.fillStyle = 'rgba(58,167,232,0.9)';
    for (let i = 0; i < 3; i++) {
      const dy = (drop + i * 15) % 46;
      ctx.beginPath();
      ctx.arc(canX + 30 + Math.sin((time + i * 200) / 300) * 2, canY + 4 + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------------------------------------------------------------- whole frame

export function drawGame(ctx, garden, ui, time) {
  const { season, dayInSeason } = seasonOf(garden.day);
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, season.skyTop);
  sky.addColorStop(1, season.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 108, CANVAS_W, 500);
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(0, 108, CANVAS_W, 500);
  }

  // Top bar.
  ctx.fillStyle = 'rgba(43,33,24,0.92)';
  ctx.fillRect(0, 0, CANVAS_W, 56);
  text(ctx, '🌻 Sunpetal Hollow', 20, 36, 'bold 26px sans-serif', GOLD);
  text(ctx, `🪙 ${garden.coins} coins`, 330, 35, 'bold 20px sans-serif', '#ffffff');
  text(ctx, `Day ${Math.min(garden.day, 40)} / 40`, 520, 34, '18px sans-serif', '#ffffff');
  const score = garden.yearOver ? garden.score : liveScore(garden);
  text(ctx, `Score ${score}`, 660, 34, '18px sans-serif', '#ffffff');
  ctx.fillStyle = '#e86a1c';
  roundRect(ctx, 860, 10, 130, 36, 8);
  ctx.fill();
  text(ctx, '🌙 End Day ⏎', 925, 34, 'bold 17px sans-serif', '#ffffff', 'center');
  ctx.fillStyle = '#2f9e44';
  roundRect(ctx, 1000, 10, 150, 36, 8);
  ctx.fill();
  text(ctx, 'Sell harvest (S)', 1075, 34, 'bold 17px sans-serif', '#ffffff', 'center');
  text(
    ctx, garden.muted ? '🔇 Muted (M)' : '🔊 Sound (M)', 1268, 34, '15px sans-serif',
    garden.muted ? '#9db8c8' : '#ffffff', 'right',
  );

  // Calendar strip: each season's name above its ten day cells.
  let calX = 36;
  for (let s = 0; s < SEASONS.length; s++) {
    const group = SEASONS[s];
    const groupW = 10 * 22 + 9 * 3;
    text(ctx, group.name, calX + groupW / 2, 76, 'bold 13px sans-serif', group.accent, 'center');
    for (let d = 1; d <= 10; d++) {
      const globalDay = s * 10 + d;
      const cellX = calX + (d - 1) * 25;
      if (globalDay === garden.day) {
        ctx.fillStyle = GOLD;
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 2;
      } else if (globalDay < garden.day) {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = group.accent;
      } else {
        ctx.fillStyle = '#ffffff';
      }
      roundRect(ctx, cellX, 82, 22, 24, 4);
      ctx.fill();
      if (globalDay === garden.day) ctx.stroke();
      ctx.globalAlpha = 1;
      text(ctx, String(d), cellX + 11, 99, 'bold 12px sans-serif', '#2b2118', 'center');
    }
    calX += groupW + 18;
  }
  text(ctx, `${season.name} · Day ${dayInSeason} of 10`, 1244, 76, 'bold 16px sans-serif', '#2b2118', 'right');
  const weatherLine = garden.weather === 'rainy'
    ? '🌧 Rainy — beds watered free'
    : garden.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
  text(ctx, weatherLine, 1244, 98, '14px sans-serif', '#2b2118', 'right');

  // Beds.
  for (let i = 0; i < garden.plots.length; i++) drawBed(ctx, garden, ui, i, time);

  // Gardener panel.
  ctx.fillStyle = PANEL;
  roundRect(ctx, 900, 122, 344, 472, 12);
  ctx.fill();
  text(ctx, 'YOUR GARDENER', 1072, 150, 'bold 18px sans-serif', '#2b2118', 'center');
  text(
    ctx,
    ui.tool === 'can' ? 'Watering can in hand — click a bed!' : 'Pick a tool below, then click a bed',
    1072, 174, '14px sans-serif', '#5a4a38', 'center',
  );
  drawGardener(ctx, garden, ui, time);
  const toolName = ui.tool === 'can' ? '🪣 Watering Can' : ui.tool === 'harvest' ? '🧺 Harvest Basket' : '🌱 Seed Pouch';
  const hint = ui.tool === 'can'
    ? 'Click a bed to water it (W)'
    : ui.tool === 'harvest' ? 'Click a READY crop to pick it (E)' : 'Click a bed to plant the seed (1–6)';
  text(ctx, toolName, 1072, 436, 'bold 16px sans-serif', '#2b2118', 'center');
  text(ctx, hint, 1072, 460, '13px sans-serif', '#5a4a38', 'center');
  text(ctx, `Harvested: ${garden.harvestedTotal} · Planted: ${garden.plantedTotal}`, 1072, 492, 'bold 15px sans-serif', '#2b2118', 'center');
  // Tool buttons.
  const tools = [
    { id: 'seed', label: '🌱 Seeds' },
    { id: 'can', label: '🪣 Water' },
    { id: 'harvest', label: '🧺 Pick' },
  ];
  tools.forEach((tool, i) => {
    const bx = 924 + i * 108;
    ctx.fillStyle = ui.tool === tool.id ? GOLD : '#ffffff';
    roundRect(ctx, bx, 512, 100, 40, 8);
    ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = ui.tool === tool.id ? 2 : 1;
    roundRect(ctx, bx, 512, 100, 40, 8);
    ctx.stroke();
    text(ctx, tool.label, bx + 50, 538, 'bold 14px sans-serif', '#2b2118', 'center');
  });
  text(ctx, 'W = can · E = pick · 1–6 = seeds · S = sell · ⏎ = end day', 1072, 578, '12px sans-serif', '#5a4a38', 'center');

  // Message bar.
  ctx.fillStyle = 'rgba(43,33,24,0.92)';
  roundRect(ctx, 36, 600, 844, 30, 8);
  ctx.fill();
  text(ctx, garden.message, 52, 620, '15px sans-serif', '#ffe9a8');

  // Seed pouch panel.
  ctx.fillStyle = PANEL;
  roundRect(ctx, 36, 640, 760, 142, 12);
  ctx.fill();
  text(ctx, '🌱 SEED POUCH — click a seed (or press 1–6), then click a bed', 52, 664, 'bold 16px sans-serif', '#2b2118');
  CROPS.forEach((crop, i) => {
    const card = { x: 52 + i * 122, y: 676, w: 112, h: 92 };
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, card.x, card.y, card.w, card.h, 8);
    ctx.fill();
    if (ui.selected === crop.id) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      roundRect(ctx, card.x, card.y, card.w, card.h, 8);
      ctx.stroke();
    }
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(card.x + 16, card.y + 18, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,33,24,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, crop.short, card.x + 28, card.y + 23, 'bold 13px sans-serif', '#2b2118');
    text(ctx, `have ${garden.seeds[crop.id] ?? 0} · ${crop.seedCost}c`, card.x + 12, card.y + 44, '12px sans-serif', '#5a4a38');
    text(ctx, `${crop.stages}d · sells ${sellValue(crop, season.id)}c`, card.x + 12, card.y + 62, '12px sans-serif', '#5a4a38');
    const fav = crop.favourite === season.id;
    text(
      ctx, fav ? `★ loves ${crop.favourite}!` : `loves ${crop.favourite}`,
      card.x + 12, card.y + 80, '12px sans-serif', fav ? '#8a6d00' : '#8a8a8a',
    );
  });

  // Harvest basket panel.
  ctx.fillStyle = PANEL;
  roundRect(ctx, 812, 640, 432, 142, 12);
  ctx.fill();
  text(ctx, `🧺 HARVEST BASKET — worth ${basketValue(garden)} coins (S to sell)`, 828, 664, 'bold 16px sans-serif', '#2b2118');
  const held = CROPS.filter((c) => (garden.basket[c.id] ?? 0) > 0);
  if (held.length === 0) {
    text(ctx, 'Nothing picked yet — harvest a READY crop!', 828, 700, '14px sans-serif', '#5a4a38');
  } else {
    held.forEach((crop, i) => {
      const col = Math.floor(i / 3);
      const row = i % 3;
      const x = 828 + col * 210;
      const y = 700 + row * 24;
      ctx.fillStyle = crop.colour;
      ctx.beginPath();
      ctx.arc(x + 6, y - 4, 6, 0, Math.PI * 2);
      ctx.fill();
      const value = sellValue(crop, season.id) * garden.basket[crop.id];
      text(ctx, `${crop.short} × ${garden.basket[crop.id]} (${value}c)`, x + 18, y, '14px sans-serif', '#2b2118');
    });
  }

  // Year-over overlay.
  if (garden.yearOver) {
    ctx.fillStyle = 'rgba(43,33,24,0.78)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#fff8e6';
    roundRect(ctx, 340, 220, 600, 340, 16);
    ctx.fill();
    text(ctx, '🌻 The year is over!', 640, 290, 'bold 34px sans-serif', '#2b2118', 'center');
    text(ctx, `Final score: ${garden.score}`, 640, 340, '22px sans-serif', '#2b2118', 'center');
    text(ctx, `Crops harvested: ${garden.harvestedTotal}`, 640, 380, '18px sans-serif', '#5a4a38', 'center');
    text(ctx, `Coins in the purse: ${garden.coins}`, 640, 412, '18px sans-serif', '#5a4a38', 'center');
    text(ctx, 'Press R to garden a new year', 640, 470, 'bold 20px sans-serif', '#2f9e44', 'center');
  }
}
