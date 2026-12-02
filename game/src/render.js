// VERDANT VALE — renderer: every pixel of the garden, HUD and calendar.
// Canvas 2D only, procedural art, no images. Geometry helpers are exported
// so input.js clicks exactly what this file draws.

import {
  CROPS, SEASONS, ZONES, UPGRADES, RECIPES, BOSSES, WEATHERS,
  GOAL_COINS, cropById,
} from './config.js';
import { seasonOf, dayNumber, seedCount, harvestCount } from './state.js';

export const W = 1280;
export const H = 720;
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const CENTER_X = 204;
const CENTER_W = 872;
const ZONE_Y = [66, 244, 422];
const ZONE_H = 168;
const PLOT_W = 278;
const PLOT_H = 64;
const PLOT_GAP_X = 12;
const PLOT_GAP_Y = 8;

export function plotRect(zoneIndex, plotIndex) {
  const col = plotIndex % 3;
  const row = Math.floor(plotIndex / 3);
  return {
    x: CENTER_X + 8 + col * (PLOT_W + PLOT_GAP_X),
    y: ZONE_Y[zoneIndex] + 26 + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function seedRect(i) {
  return { x: 10, y: 102 + i * 26, w: 186, h: 24 };
}

export function toolRect(i) {
  return { x: 214 + i * 118, y: 648, w: 110, h: 56 };
}

export function upgradeRect(i) {
  return { x: 1090, y: 262 + i * 17, w: 182, h: 16 };
}

export function recipeRect(i) {
  return { x: 1090, y: 488 + i * 17, w: 182, h: 16 };
}

export function harvestRect(i) {
  return { x: 1090, y: 104 + i * 17, w: 182, h: 16 };
}

export function endDayRect() {
  return { x: 968, y: 648, w: 108, h: 56 };
}

export function wellRect() {
  return { x: 846, y: 648, w: 112, h: 56 };
}

export function zoneUnlockRect(zoneIndex) {
  return { x: CENTER_X + CENTER_W - 150, y: ZONE_Y[zoneIndex] + 2, w: 142, h: 20 };
}

function inRect(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export function hitTest(state, x, y) {
  for (let zi = 0; zi < 3; zi += 1) {
    if (!state.zones[zi].unlocked && inRect(zoneUnlockRect(zi), x, y)) return { kind: 'unlock', zone: zi };
    if (!state.zones[zi].unlocked) continue;
    for (let pi = 0; pi < 6; pi += 1) {
      if (inRect(plotRect(zi, pi), x, y)) return { kind: 'plot', zone: zi, plot: pi };
    }
  }
  for (let i = 0; i < CROPS.length; i += 1) {
    if (inRect(seedRect(i), x, y)) return { kind: 'seed', crop: CROPS[i].id };
  }
  for (let i = 0; i < 4; i += 1) {
    if (inRect(toolRect(i), x, y)) return { kind: 'tool', tool: ['can', 'hoe', 'spray', 'hand'][i] };
  }
  for (let i = 0; i < UPGRADES.length; i += 1) {
    if (inRect(upgradeRect(i), x, y)) return { kind: 'upgrade', id: UPGRADES[i].id };
  }
  for (let i = 0; i < RECIPES.length; i += 1) {
    if (inRect(recipeRect(i), x, y)) return { kind: 'recipe', id: RECIPES[i].id };
  }
  for (let i = 0; i < 8; i += 1) {
    if (inRect(harvestRect(i), x, y)) return { kind: 'sell', crop: CROPS[i].id };
  }
  if (inRect(endDayRect(), x, y)) return { kind: 'endday' };
  if (inRect(wellRect(), x, y)) return { kind: 'well' };
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCrop(ctx, crop, stage, cx, cy, scale, wilted, sparkle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (stage === 1) {
    ctx.fillStyle = '#5a3d24';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-14 + i * 7, 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(-8, -6, -14, -10);
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(8, -6, 14, -10);
    ctx.stroke();
  } else if (stage === 3) {
    const leaf = wilted ? '#8a7a3a' : crop.leaf;
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.ellipse(-8, -2, 12, 9, -0.4, 0, Math.PI * 2);
    ctx.ellipse(8, -2, 12, 9, 0.4, 0, Math.PI * 2);
    ctx.ellipse(0, -10, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 4) {
    const leaf = wilted ? '#8a7a3a' : crop.leaf;
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.ellipse(-9, 0, 13, 9, -0.4, 0, Math.PI * 2);
    ctx.ellipse(9, 0, 13, 9, 0.4, 0, Math.PI * 2);
    ctx.ellipse(0, -10, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.color;
    if (crop.shape === 'root') {
      ctx.beginPath();
      ctx.moveTo(-6, 2);
      ctx.lineTo(6, 2);
      ctx.lineTo(0, 16);
      ctx.closePath();
      ctx.fill();
    } else if (crop.shape === 'stalk') {
      ctx.fillRect(-2, -26, 4, 30);
      ctx.beginPath();
      ctx.ellipse(0, -14, 6, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (const [dx, dy, r] of [[-10, -4, 6], [10, -4, 6], [0, -14, 7], [-4, 6, 5], [6, 6, 5]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (sparkle > 0) {
      ctx.strokeStyle = '#fff8b0';
      ctx.lineWidth = 2;
      for (const [dx, dy] of [[-18, -18], [18, -20], [0, -24]]) {
        ctx.beginPath();
        ctx.moveTo(dx - 4, dy);
        ctx.lineTo(dx + 4, dy);
        ctx.moveTo(dx, dy - 4);
        ctx.lineTo(dx, dy + 4);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPest(ctx, kind, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = kind === 'aphid' ? '#3a2a1a' : '#7a5a8a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(6, -3, 2, 0, Math.PI * 2);
  ctx.arc(6, 3, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-6, i * 4);
    ctx.lineTo(-14, i * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#4a90d9';
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.lineTo(14, -8);
  ctx.lineTo(18, 10);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f6db3';
  ctx.fillRect(-18, -12, 6, 22);
  ctx.strokeStyle = '#2f6db3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.quadraticCurveTo(30, -12, 30, 2);
  ctx.stroke();
  ctx.fillStyle = '#7ec8f2';
  ctx.beginPath();
  ctx.arc(30, 4, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGardener(ctx, x, y, tool) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-8, 18, 7, 16);
  ctx.fillRect(2, 18, 7, 16);
  ctx.fillStyle = '#e07830';
  ctx.fillRect(-11, -2, 23, 22);
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.ellipse(0, -18, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-15, -26, 30, 8);
  if (tool === 'can') drawWateringCan(ctx, 18, 8, 0.8, 0.2);
  if (tool === 'spray') {
    ctx.fillStyle = '#4a90d9';
    ctx.fillRect(14, -4, 8, 16);
    ctx.fillStyle = '#bfe8ff';
    ctx.beginPath();
    ctx.arc(26, -6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const x0 = 560;
  const y0 = 8;
  ctx.fillStyle = '#fff8e0';
  roundRect(ctx, x0 - 6, y0 - 2, 336, 42, 6);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEASON CALENDAR', x0, y0 + 11);
  const now = dayNumber(state);
  for (let s = 0; s < 4; s += 1) {
    for (let d = 1; d <= 8; d += 1) {
      const n = s * 8 + d + (state.year - 1) * 32;
      const cx = x0 + s * 82 + (d - 1) * 10;
      const cy = y0 + 20;
      ctx.fillStyle = SEASONS[s].color;
      ctx.fillRect(cx, cy, 9, 14);
      if (n === now) {
        ctx.strokeStyle = '#d7263d';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 1, cy - 1, 11, 16);
      }
      if (d === 7) {
        ctx.fillStyle = '#d7263d';
        ctx.font = 'bold 8px sans-serif';
        ctx.fillText('B', cx + 1, cy + 11);
      }
    }
    ctx.fillStyle = '#3a2a1a';
    ctx.font = '9px sans-serif';
    ctx.fillText(SEASONS[s].name.slice(0, 3), x0 + s * 82, y0 + 41);
  }
}

function drawHeader(ctx, state) {
  const season = seasonOf(state);
  ctx.fillStyle = '#2b4a2b';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#fff8e0';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌿 VERDANT VALE', 10, 26);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#cfe8b0';
  ctx.fillText('Year ' + state.year + ' · grow · water · harvest · defeat the bosses', 10, 44);
  ctx.fillStyle = '#ffd23f';
  roundRect(ctx, 300, 8, 130, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('🪙 ' + state.coins, 312, 27);
  ctx.font = '10px sans-serif';
  ctx.fillText('Goal ' + GOAL_COINS + ' · ' + Math.min(100, Math.round((state.coins / GOAL_COINS) * 100)) + '%', 312, 42);
  ctx.fillStyle = '#2b4a2b';
  ctx.fillRect(438, 8, 110, 42);
  ctx.fillStyle = '#fff8e0';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(season.name + ' · D' + state.day + '/8', 444, 27);
  ctx.font = '10px sans-serif';
  const weather = WEATHERS.find((w) => w.id === state.weather) ?? WEATHERS[0];
  ctx.fillText(weather.icon + ' ' + weather.name, 444, 42);
  drawCalendar(ctx, state);
  ctx.fillStyle = '#fff8e0';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('💧 Can ' + state.can + '/' + state.canMax, 906, 24);
  ctx.fillText('⚡ Energy ' + state.energy, 906, 42);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(1100, 32, 164 * Math.min(1, state.coins / GOAL_COINS), 6);
  ctx.strokeStyle = '#fff8e0';
  ctx.strokeRect(1100, 32, 164, 6);
}

function drawSeeds(ctx, state) {
  ctx.fillStyle = '#f7ecd2';
  roundRect(ctx, 6, 64, 194, 576, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('🌱 SEED SHOP  (' + seedCount(state) + ' seeds)', 14, 84);
  ctx.font = '10px sans-serif';
  ctx.fillStyle = '#6b5a3a';
  ctx.fillText('Click a seed, then a bed. 1-9 keys too.', 14, 98);
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const r = seedRect(i);
    const selected = state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#ffd23f' : '#fff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 5);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#d7263d';
      ctx.lineWidth = 2;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(r.x + 12, r.y + 13, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = '11px sans-serif';
    ctx.fillText(crop.name, r.x + 24, r.y + 15);
    ctx.textAlign = 'right';
    ctx.fillText('×' + state.seeds[crop.id] + '  ' + crop.seed + '🪙', r.x + r.w - 6, r.y + 15);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#6b5a3a';
  ctx.font = '10px sans-serif';
  ctx.fillText('★ = best season: grows fast,', 14, 582);
  ctx.fillText('sells +50%. Click seed name', 14, 596);
  ctx.fillText('twice to BUY 1 more.', 14, 610);
}

function drawZone(ctx, state, zi) {
  const zone = state.zones[zi];
  const y = ZONE_Y[zi];
  ctx.fillStyle = zone.def.tint;
  roundRect(ctx, CENTER_X, y, CENTER_W, ZONE_H, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e0';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(zone.def.name.toUpperCase() + '  ·  soil ×' + zone.def.soil + '  ·  ' + zone.def.note, CENTER_X + 10, y + 17);
  if (!zone.unlocked) {
    ctx.fillStyle = '#ffd23f';
    const r = zoneUnlockRect(zi);
    roundRect(ctx, r.x, r.y, r.w, r.h, 5);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('🔒 Unlock ' + zone.def.unlock + '🪙', r.x + 8, r.y + 14);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, CENTER_X + 8, y + 26, CENTER_W - 16, ZONE_H - 34, 6);
    ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.font = '13px sans-serif';
    ctx.fillText('Locked beds — click UNLOCK when you can afford it.', CENTER_X + 220, y + 100);
    return;
  }
  for (let pi = 0; pi < 6; pi += 1) {
    const plot = zone.plots[pi];
    const r = plotRect(zi, pi);
    const moist = plot.moisture;
    ctx.fillStyle = moist > 50 ? '#5a3d24' : moist > 20 ? '#6b4a2b' : '#8a6a42';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 1;
    for (let f = 0; f < 3; f += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + 16 + f * 16);
      ctx.lineTo(r.x + r.w - 10, r.y + 16 + f * 16);
      ctx.stroke();
    }
    if (plot.crop) {
      const crop = cropById(plot.crop);
      drawCrop(ctx, crop, plot.stage, r.x + 46, r.y + 40, 1, plot.wilted, plot.sparkle);
      ctx.fillStyle = '#fff8e0';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(crop.name, r.x + 84, r.y + 22);
      ctx.font = '11px sans-serif';
      const stageName = ['—', 'Seed', 'Sprout', 'Growing', 'RIPE!'][plot.stage];
      ctx.fillStyle = plot.stage === 4 ? '#ffd23f' : '#d8e8c8';
      ctx.fillText(plot.wilted ? 'WILTED — water!' : stageName, r.x + 84, r.y + 40);
      ctx.fillStyle = '#7ec8f2';
      ctx.fillRect(r.x + 84, r.y + 48, 120, 6);
      ctx.fillStyle = '#2f6db3';
      ctx.fillRect(r.x + 84, r.y + 48, 120 * (plot.moisture / 100), 6);
    } else {
      ctx.fillStyle = '#c9b18a';
      ctx.font = '12px sans-serif';
      ctx.fillText('empty bed — click to plant', r.x + 20, r.y + 38);
    }
    if (plot.pest) drawPest(ctx, plot.pest, r.x + r.w - 30, r.y + 20);
  }
}

function drawBoss(ctx, state) {
  const boss = state.boss;
  if (!boss) return;
  const pct = Math.max(0, boss.hp / boss.maxHp);
  ctx.fillStyle = '#3a0a0a';
  roundRect(ctx, CENTER_X, 596, CENTER_W, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#ff5a5a';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('⚠ BOSS: ' + boss.def.name + '  —  Phase ' + boss.phase + '/3: ' + boss.def.phases[boss.phase - 1], CENTER_X + 12, 615);
  ctx.fillStyle = '#5a1a1a';
  ctx.fillRect(CENTER_X + 12, 624, CENTER_W - 24, 10);
  ctx.fillStyle = pct > 0.5 ? '#e23b2e' : '#f2b705';
  ctx.fillRect(CENTER_X + 12, 624, (CENTER_W - 24) * pct, 10);
  ctx.fillStyle = '#fff';
  ctx.font = '11px sans-serif';
  ctx.fillText(Math.ceil(boss.hp) + ' / ' + boss.maxHp + ' HP — click the boss to SPRAY!', CENTER_X + 430, 615);
  const bx = boss.x + Math.sin(Date.now() / 300) * 8;
  ctx.save();
  ctx.translate(bx, 330);
  ctx.fillStyle = boss.def.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 46, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-16, -10, 8, 0, Math.PI * 2);
  ctx.arc(16, -10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d7263d';
  ctx.beginPath();
  ctx.arc(-16, -10, 4, 0, Math.PI * 2);
  ctx.arc(16, -10, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = boss.def.color;
  ctx.lineWidth = 5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 16, 24);
    ctx.lineTo(i * 20, 44);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRight(ctx, state) {
  ctx.fillStyle = '#f7ecd2';
  roundRect(ctx, 1084, 64, 190, 576, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('🧺 HARVEST  (' + harvestCount(state) + ')', 1092, 84);
  ctx.font = '10px sans-serif';
  ctx.fillStyle = '#6b5a3a';
  ctx.fillText('Click a row to sell 1 unit.', 1092, 98);
  const top = CROPS.slice(0, 8);
  for (let i = 0; i < top.length; i += 1) {
    const crop = top[i];
    const r = harvestRect(i);
    ctx.fillStyle = state.harvest[crop.id] > 0 ? '#fff' : '#e8dcc0';
    roundRect(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(r.x + 8, r.y + 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = '10px sans-serif';
    ctx.fillText(crop.name + ' ×' + state.harvest[crop.id], r.x + 18, r.y + 11);
    ctx.textAlign = 'right';
    ctx.fillText(crop.price + '🪙', r.x + r.w - 4, r.y + 11);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('⬆ UPGRADES (12)', 1092, 250);
  for (let i = 0; i < UPGRADES.length; i += 1) {
    const up = UPGRADES[i];
    const r = upgradeRect(i);
    const owned = !!state.upgrades[up.id];
    ctx.fillStyle = owned ? '#cfe8b0' : '#fff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = '10px sans-serif';
    ctx.fillText((owned ? '✓ ' : '') + up.name, r.x + 4, r.y + 11);
    ctx.textAlign = 'right';
    ctx.fillText(owned ? 'OWNED' : up.cost + '🪙', r.x + r.w - 4, r.y + 11);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('🍲 RECIPES', 1092, 476);
  for (let i = 0; i < RECIPES.length; i += 1) {
    const recipe = RECIPES[i];
    const r = recipeRect(i);
    ctx.fillStyle = '#fff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = '10px sans-serif';
    ctx.fillText(recipe.name, r.x + 4, r.y + 11);
    ctx.textAlign = 'right';
    ctx.fillText('+' + recipe.pay + '🪙', r.x + r.w - 4, r.y + 11);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('📜 LOG', 1092, 600);
  ctx.font = '10px sans-serif';
  ctx.fillStyle = '#5a4a2a';
  state.log.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line.slice(0, 34), 1092, 614 + i * 12);
  });
}

function drawToolbar(ctx, state, mouse) {
  ctx.fillStyle = '#2b4a2b';
  ctx.fillRect(0, 642, W, 78);
  const tools = [
    { id: 'can', label: '💧 Watering Can', key: 'C' },
    { id: 'hoe', label: '⛏ Hoe / Clear', key: 'H' },
    { id: 'spray', label: '🧴 Bug Spray', key: 'S' },
    { id: 'hand', label: '✋ Harvest Hand', key: 'V' },
  ];
  for (let i = 0; i < tools.length; i += 1) {
    const r = toolRect(i);
    const active = state.tool === tools[i].id;
    ctx.fillStyle = active ? '#ffd23f' : '#fff8e0';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(tools[i].label, r.x + 8, r.y + 24);
    ctx.font = '10px sans-serif';
    ctx.fillText('key ' + tools[i].key, r.x + 8, r.y + 42);
  }
  drawGardener(ctx, 700, 668, state.tool);
  ctx.fillStyle = '#fff8e0';
  ctx.font = '11px sans-serif';
  ctx.fillText('Mira the gardener', 660, 712);
  const wr = wellRect();
  ctx.fillStyle = '#7ec8f2';
  roundRect(ctx, wr.x, wr.y, wr.w, wr.h, 8);
  ctx.fill();
  ctx.fillStyle = '#123a5a';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('⛲ Well: refill', wr.x + 8, wr.y + 24);
  ctx.font = '10px sans-serif';
  ctx.fillText('free · key R', wr.x + 8, wr.y + 42);
  const er = endDayRect();
  ctx.fillStyle = '#f2b705';
  roundRect(ctx, er.x, er.y, er.w, er.h, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('🌙 END DAY', er.x + 8, er.y + 26);
  ctx.font = '10px sans-serif';
  ctx.fillText('Space · crops grow', er.x + 8, er.y + 44);
  ctx.fillStyle = '#fff8e0';
  ctx.font = '10px sans-serif';
  ctx.fillText(`🌱${state.stats.planted} 💧${state.stats.watered} 🧺${state.stats.harvested} 🐛${state.stats.pestsSquashed} 👹${state.stats.bossesBeaten}`, 1090, 712);
  if (state.message && state.messageTimer > 0) {
    ctx.fillStyle = '#d7263d';
    roundRect(ctx, 380, 596, 520, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, 640, 621);
    ctx.textAlign = 'left';
  }
  if (mouse) {
    if (state.tool === 'can') drawWateringCan(ctx, mouse.x, mouse.y, 0.9, 0.35);
    else if (state.tool === 'spray') {
      ctx.fillStyle = '#4a90d9';
      ctx.fillRect(mouse.x - 4, mouse.y - 14, 8, 20);
    }
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state, screen, mouse) {
    ctx.save();
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
      state.shake -= 1;
    }
    const season = seasonOf(state);
    ctx.fillStyle = season.sky;
    ctx.fillRect(-10, -10, W + 20, H + 20);
    if (screen === SCREEN_TITLE) {
      drawTitle(ctx, state);
      ctx.restore();
      return;
    }
    drawHeader(ctx, state);
    drawSeeds(ctx, state);
    for (let zi = 0; zi < 3; zi += 1) drawZone(ctx, state, zi);
    drawRight(ctx, state);
    drawToolbar(ctx, state, mouse);
    drawBoss(ctx, state);
    if (screen === SCREEN_OVER) drawOver(ctx, state);
    ctx.restore();
  }

  function drawTitle(ctx, state) {
    ctx.fillStyle = '#2b4a2b';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#7ec850';
    ctx.beginPath();
    ctx.ellipse(640, 560, 560, 130, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌿 VERDANT VALE', 640, 150);
    ctx.font = '22px sans-serif';
    ctx.fillText('4 seasons · 18 crops · 3 bosses · 12 upgrades · 6 recipes', 640, 200);
    ctx.font = '16px sans-serif';
    ctx.fillText('Plant seeds, water the beds, squash pests and beat the bosses', 640, 240);
    ctx.fillText('before the year ends. Earn 2000 coins to become Verdant Master!', 640, 268);
    for (let i = 0; i < CROPS.length; i += 1) {
      drawCrop(ctx, CROPS[i], 4, 220 + (i % 9) * 100, 330 + Math.floor(i / 9) * 70, 1.4, false, 0);
    }
    drawGardener(ctx, 640, 470, 'can');
    ctx.fillStyle = '#ffd23f';
    roundRect(ctx, 490, 520, 300, 56, 10);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('▶  CLICK OR PRESS SPACE', 640, 556);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#cfe8b0';
    ctx.fillText('Mouse: plant · water · harvest · squash    Keys: 1-9 seeds · C/H/S/V tools · R well · Space end day', 640, 620);
    ctx.textAlign = 'left';
  }

  function drawOver(ctx, state) {
    ctx.fillStyle = 'rgba(20,30,20,0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff8e0';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.won ? '★ VERDANT MASTER! ★' : 'THE YEAR ENDS', 640, 300);
    ctx.font = '20px sans-serif';
    ctx.fillText(`Coins ${state.coins} · Harvested ${state.stats.harvested} · Bosses beaten ${state.stats.bossesBeaten} · Days ${state.stats.daysPlayed}`, 640, 350);
    ctx.fillText('Press Space to play again.', 640, 390);
    ctx.textAlign = 'left';
  }

  return { draw };
}
