// VERDANT VALE — game state: one fresh garden, its plots, pests and boss.
// Pure data plus tiny helpers; the rules live in world.js.

import {
  CROPS, SEASONS, ZONES, PLOTS_PER_ZONE, START_COINS, CAN_BASE,
} from './config.js';

export function createPlot(zoneIndex, plotIndex) {
  return {
    zone: zoneIndex,
    index: plotIndex,
    crop: null, // crop id or null when empty
    stage: 0, // 0 empty, 1 seed, 2 sprout, 3 growing, 4 ripe
    growth: 0, // days of growth banked
    moisture: 60, // 0..100, crops only grow above 20
    pest: null, // pest kind sitting on this plot, or null
    wilted: false,
    sparkle: 0, // frames left of the harvest sparkle
  };
}

export function createGameState() {
  const zones = ZONES.map((zone, zi) => ({
    def: zone,
    unlocked: zone.unlock === 0,
    plots: Array.from({ length: PLOTS_PER_ZONE }, (_, pi) => createPlot(zi, pi)),
  }));
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = 0;
  seeds.radish = 4;
  seeds.lettuce = 3;
  seeds.carrot = 2;
  const harvest = {};
  for (const crop of CROPS) harvest[crop.id] = 0;
  return {
    coins: START_COINS,
    day: 1, // day inside the current season, 1..8
    seasonIndex: 0,
    year: 1,
    weather: 'sunny',
    weatherName: 'Sunny',
    can: CAN_BASE,
    canMax: CAN_BASE,
    energy: 100,
    selectedSeed: 'radish',
    tool: 'can', // can | hoe | spray | hand
    upgrades: {},
    zones,
    seeds,
    harvest,
    pests: [], // { plot, kind, hp }
    boss: null, // { def, hp, maxHp, phase, x, y, vx }
    bossDefeated: {},
    log: ['Welcome to Verdant Vale! Plant radish seeds, water them, harvest.'],
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, pestsSquashed: 0, bossesBeaten: 0, daysPlayed: 0 },
    won: false,
    over: false,
    message: '',
    messageTimer: 0,
    shake: 0,
  };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function dayNumber(state) {
  return (state.year - 1) * 32 + state.seasonIndex * 8 + state.day;
}

export function allPlots(state) {
  const out = [];
  for (const zone of state.zones) for (const plot of zone.plots) out.push(plot);
  return out;
}

export function unlockedPlots(state) {
  const out = [];
  for (const zone of state.zones) {
    if (!zone.unlocked) continue;
    for (const plot of zone.plots) out.push(plot);
  }
  return out;
}

export function seedCount(state) {
  return Object.values(state.seeds).reduce((a, b) => a + b, 0);
}

export function harvestCount(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}

export function addLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 5) state.log.length = 5;
}

export function flash(state, text) {
  state.message = text;
  state.messageTimer = 150;
}
