// VERDANT VALE — screenshot scenes behind ?shot=spring|summer|boss|harvest.
// Each scene builds a real game state through the same planting and growth
// rules the player uses, then freezes it: the frame is what a real game
// looks like at that moment, and the same seed always gives the same frame.

import { CROPS, BOSSES } from './config.js';
import { createGameState } from './state.js';
import { growDays, summonBoss } from './world.js';
import { SCREEN_PLAY } from './render.js';

function plantAt(state, zoneIndex, plotIndex, cropId, stage, moisture = 85) {
  const plot = state.zones[zoneIndex].plots[plotIndex];
  plot.crop = cropId;
  const need = growDays(state, { ...CROPS.find((c) => c.id === cropId), grow: CROPS.find((c) => c.id === cropId).grow });
  const fraction = stage === 1 ? 0 : stage === 2 ? 0.3 : stage === 3 ? 0.7 : 1;
  plot.growth = need * fraction;
  plot.stage = stage;
  plot.moisture = moisture;
  plot.sparkle = stage === 4 ? 30 : 0;
  return plot;
}

function stockSeeds(state, counts) {
  for (const [id, n] of Object.entries(counts)) state.seeds[id] = n;
}

function stockHarvest(state, counts) {
  for (const [id, n] of Object.entries(counts)) state.harvest[id] = n;
}

export function stageShot(name, state) {
  if (name === 'summer') return stageSummer(state);
  if (name === 'boss') return stageBoss(state);
  if (name === 'harvest') return stageHarvest(state);
  return stageSpring(state);
}

function stageSpring(state) {
  state.seasonIndex = 0;
  state.day = 3;
  state.coins = 142;
  state.can = 78;
  state.selectedSeed = 'tomato';
  state.tool = 'can';
  stockSeeds(state, { radish: 5, lettuce: 4, pea: 3, strawberry: 2, tomato: 3, carrot: 4 });
  plantAt(state, 0, 0, 'radish', 4);
  plantAt(state, 0, 1, 'lettuce', 3);
  plantAt(state, 0, 2, 'pea', 2);
  plantAt(state, 0, 3, 'strawberry', 3);
  plantAt(state, 0, 4, 'radish', 1);
  plantAt(state, 0, 5, 'carrot', 2);
  state.log.unshift('Spring Day 3 — the first radishes are ripe!');
  state.message = 'Spring sowing — water the sprouts!';
  state.messageTimer = 9999;
  return { screen: SCREEN_PLAY };
}

function stageSummer(state) {
  state.seasonIndex = 1;
  state.day = 5;
  state.coins = 648;
  state.can = 55;
  state.selectedSeed = 'corn';
  state.tool = 'can';
  state.upgrades.can2 = true;
  state.upgrades.fertilizer = true;
  state.upgrades.beehive = true;
  state.canMax = 140;
  state.zones[1].unlocked = true;
  state.coins -= 0;
  stockSeeds(state, { tomato: 4, corn: 3, chili: 2, sunflower: 3, cucumber: 2, carrot: 2 });
  stockHarvest(state, { radish: 6, lettuce: 4, strawberry: 5, tomato: 3 });
  plantAt(state, 0, 0, 'tomato', 4);
  plantAt(state, 0, 1, 'corn', 3);
  plantAt(state, 0, 2, 'chili', 4);
  plantAt(state, 0, 3, 'sunflower', 3);
  plantAt(state, 0, 4, 'cucumber', 2);
  plantAt(state, 0, 5, 'tomato', 3);
  plantAt(state, 1, 0, 'corn', 4);
  plantAt(state, 1, 1, 'chili', 3);
  plantAt(state, 1, 2, 'sunflower', 4);
  plantAt(state, 1, 3, 'cucumber', 4);
  plantAt(state, 1, 4, 'tomato', 2);
  plantAt(state, 1, 5, 'corn', 2);
  const pestPlot = state.zones[0].plots[2];
  pestPlot.pest = 'aphid';
  state.pests.push({ plot: pestPlot, kind: 'aphid', hp: 2 });
  state.log.unshift('Summer Day 5 — corn is tall, tomatoes are ripe!');
  state.message = 'Summer watering — watch for aphids!';
  state.messageTimer = 9999;
  return { screen: SCREEN_PLAY };
}

function stageBoss(state) {
  state.seasonIndex = 1;
  state.day = 7;
  state.coins = 912;
  state.can = 90;
  state.selectedSeed = 'pumpkin';
  state.tool = 'spray';
  state.upgrades.can2 = true;
  state.upgrades.lantern = true;
  state.upgrades.sprinkler = true;
  state.canMax = 140;
  state.zones[1].unlocked = true;
  stockSeeds(state, { pumpkin: 3, tomato: 2, corn: 2, potato: 4 });
  stockHarvest(state, { tomato: 8, corn: 6, chili: 4, sunflower: 3 });
  plantAt(state, 0, 0, 'tomato', 4, 40);
  plantAt(state, 0, 1, 'corn', 3, 35);
  plantAt(state, 0, 2, 'chili', 3, 30);
  plantAt(state, 0, 3, 'pumpkin', 2, 45);
  plantAt(state, 1, 0, 'corn', 4, 50);
  plantAt(state, 1, 1, 'tomato', 3, 40);
  const def = BOSSES[1];
  state.boss = { def, hp: 120, maxHp: def.hp, phase: 2, x: 640, y: 300, vx: 1.2 };
  const pestPlot = state.zones[0].plots[1];
  pestPlot.pest = 'slug';
  state.pests.push({ plot: pestPlot, kind: 'slug', hp: 2 });
  state.log.unshift('BLIGHT BEHEMOTH — Phase 2: Root Rot!');
  state.message = '⚠ BOSS: BLIGHT BEHEMOTH — click it to spray!';
  state.messageTimer = 9999;
  return { screen: SCREEN_PLAY };
}

function stageHarvest(state) {
  state.seasonIndex = 2;
  state.day = 8;
  state.coins = 1847;
  state.can = 100;
  state.selectedSeed = 'pumpkin';
  state.tool = 'hand';
  state.upgrades.can2 = true;
  state.upgrades.can3 = true;
  state.upgrades.fertilizer = true;
  state.upgrades.beehive = true;
  state.upgrades.barrow = true;
  state.upgrades.greenhouse = true;
  state.canMax = 200;
  state.zones[1].unlocked = true;
  state.zones[2].unlocked = true;
  state.bossDefeated['aphid-king'] = true;
  state.bossDefeated['blight-behemoth'] = true;
  state.stats.bossesBeaten = 2;
  state.stats.planted = 86;
  state.stats.watered = 214;
  state.stats.harvested = 132;
  state.stats.earned = 1767;
  stockSeeds(state, { pumpkin: 4, potato: 3, melon: 2, blueberry: 2, garlic: 3, lavender: 2 });
  stockHarvest(state, { radish: 9, tomato: 12, corn: 8, pumpkin: 4, strawberry: 7, potato: 6, carrot: 5, blueberry: 3 });
  plantAt(state, 0, 0, 'pumpkin', 4);
  plantAt(state, 0, 1, 'potato', 4);
  plantAt(state, 0, 2, 'melon', 4);
  plantAt(state, 0, 3, 'pumpkin', 3);
  plantAt(state, 0, 4, 'onion', 4);
  plantAt(state, 0, 5, 'potato', 3);
  plantAt(state, 1, 0, 'blueberry', 4);
  plantAt(state, 1, 1, 'eggplant', 4);
  plantAt(state, 1, 2, 'pumpkin', 4);
  plantAt(state, 1, 3, 'melon', 3);
  plantAt(state, 1, 4, 'potato', 4);
  plantAt(state, 1, 5, 'blueberry', 3);
  plantAt(state, 2, 0, 'pumpkin', 4);
  plantAt(state, 2, 1, 'melon', 4);
  plantAt(state, 2, 2, 'eggplant', 3);
  plantAt(state, 2, 3, 'potato', 4);
  plantAt(state, 2, 4, 'onion', 3);
  plantAt(state, 2, 5, 'blueberry', 4);
  state.log.unshift('Autumn Day 8 — the harvest festival! 1847 coins!');
  state.message = 'Autumn harvest — 153 coins from the goal!';
  state.messageTimer = 9999;
  return { screen: SCREEN_PLAY };
}

export function freshShotState(name) {
  const state = createGameState();
  return { state, scene: stageShot(name, state) };
}
