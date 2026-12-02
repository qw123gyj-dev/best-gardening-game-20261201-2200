// VERDANT VALE — rules: planting, watering, growth, pests, bosses, shop.
// Every number here is a design choice; the renderer only shows what this
// module decides. No DOM, no canvas: pure state transitions.

import {
  CROPS, SEASONS, ZONES, BOSSES, WEATHERS, RECIPES, UPGRADES,
  GOAL_COINS, CAN_BASE, cropById,
} from './config.js';
import {
  seasonOf, allPlots, unlockedPlots, addLog, flash,
} from './state.js';

export function canMaxFor(state) {
  let max = CAN_BASE;
  if (state.upgrades.can2) max += 40;
  if (state.upgrades.can3) max += 60;
  return max;
}

export function seedPrice(state, crop) {
  const discount = state.upgrades.pouch ? 2 : 0;
  return Math.max(1, crop.seed - discount);
}

export function sellPrice(state, crop) {
  let price = crop.price;
  if (seasonOf(state).id === crop.best) price = Math.round(price * 1.5);
  if (state.upgrades.beehive) price = Math.round(price * 1.25);
  return price;
}

export function growDays(state, crop) {
  let days = crop.grow;
  if (seasonOf(state).id === crop.best) days -= 1;
  if (state.upgrades.fertilizer) days -= 1;
  if (seasonOf(state).id === 'winter' && crop.best !== 'winter' && !state.upgrades.greenhouse) days += 2;
  return Math.max(1, days);
}

export function buySeed(state, cropId, count = 1) {
  const crop = cropById(cropId);
  const price = seedPrice(state, crop) * count;
  if (state.coins < price) {
    flash(state, `Need ${price} coins for ${crop.name} seeds.`);
    return false;
  }
  state.coins -= price;
  state.seeds[cropId] += count;
  addLog(state, `Bought ${count}× ${crop.name} seed for ${price} coins.`);
  return true;
}

export function plantSeed(state, plot) {
  if (plot.crop) return false;
  const cropId = state.selectedSeed;
  if (state.seeds[cropId] <= 0) {
    flash(state, `No ${cropById(cropId).name} seeds left — buy more!`);
    return false;
  }
  if (state.energy < 5) {
    flash(state, 'Too tired! End the day to rest.');
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 1;
  plot.growth = 0;
  plot.wilted = false;
  state.energy -= 5;
  state.stats.planted += 1;
  addLog(state, `Planted ${cropById(cropId).name}.`);
  return true;
}

export function waterPlot(state, plot) {
  if (state.can < 10) {
    flash(state, 'Can is empty! Click the well to refill.');
    return false;
  }
  if (plot.moisture >= 100) return false;
  const power = state.upgrades.can3 ? 2 : 1;
  const amount = 35 * power;
  plot.moisture = Math.min(100, plot.moisture + amount);
  state.can = Math.max(0, state.can - 10);
  state.energy = Math.max(0, state.energy - 2);
  state.stats.watered += 1;
  return true;
}

export function harvestPlot(state, plot) {
  if (!plot.crop || plot.stage < 4) return 0;
  const crop = cropById(plot.crop);
  const zone = state.zones[plot.zone];
  let units = crop.yield + (state.upgrades.barrow ? 1 : 0);
  units = Math.round(units * zone.def.soil);
  const price = sellPrice(state, crop) * units;
  state.harvest[plot.crop] += units;
  state.coins += price;
  state.stats.earned += price;
  state.stats.harvested += units;
  addLog(state, `Harvested ${units}× ${crop.name} (+${price} coins).`);
  plot.crop = null;
  plot.stage = 0;
  plot.growth = 0;
  plot.pest = null;
  plot.sparkle = 40;
  if (state.coins >= GOAL_COINS && !state.won) {
    state.won = true;
    addLog(state, '★ VERDANT MASTER! 2000 coins earned — the vale is yours!');
  }
  return price;
}

export function clearPlot(state, plot) {
  if (!plot.crop) return false;
  plot.crop = null;
  plot.stage = 0;
  plot.growth = 0;
  plot.pest = null;
  plot.wilted = false;
  return true;
}

export function squashPest(state, plot) {
  const pest = state.pests.find((p) => p.plot === plot);
  if (!pest) return false;
  const hits = state.upgrades.gloves ? 1 : 2;
  pest.hp -= hits;
  if (pest.hp <= 0) {
    state.pests = state.pests.filter((p) => p !== pest);
    plot.pest = null;
    state.coins += 3;
    state.stats.pestsSquashed += 1;
    addLog(state, `Squashed a ${pest.kind}! +3 coins.`);
  }
  return true;
}

export function hitBoss(state) {
  const boss = state.boss;
  if (!boss) return false;
  const damage = state.upgrades.lantern ? 20 : 10;
  boss.hp -= damage;
  boss.x += (Math.random() - 0.5) * 30;
  state.shake = 6;
  const phaseSize = boss.maxHp / 3;
  const phase = boss.hp > phaseSize * 2 ? 1 : boss.hp > phaseSize ? 2 : 3;
  if (phase !== boss.phase) {
    boss.phase = phase;
    boss.def.phases && addLog(state, `${boss.def.name}: ${boss.def.phases[phase - 1]}!`);
    spawnPestWave(state, 2);
  }
  if (boss.hp <= 0) {
    const reward = 150 + boss.maxHp;
    state.coins += reward;
    state.stats.earned += reward;
    state.stats.bossesBeaten += 1;
    state.bossDefeated[boss.def.id] = true;
    addLog(state, `★ ${boss.def.name} defeated! +${reward} coins.`);
    flash(state, `${boss.def.name} DEFEATED! +${reward} coins`);
    state.boss = null;
    state.pests = state.pests.filter((p) => p.kind !== 'boss-spawn');
  }
  return true;
}

export function spawnPestWave(state, count) {
  const plots = unlockedPlots(state).filter((p) => p.crop && !p.pest);
  for (let i = 0; i < count && plots.length > 0; i += 1) {
    const plot = plots.splice(Math.floor(Math.random() * plots.length), 1)[0];
    const kind = Math.random() < 0.5 ? 'aphid' : 'slug';
    plot.pest = kind;
    state.pests.push({ plot, kind, hp: 2 });
  }
  if (count > 0) addLog(state, `Pests creep in! Click them to squash.`);
}

export function summonBoss(state) {
  const season = seasonOf(state);
  const def = BOSSES.find((b) => b.season === season.id);
  if (!def || state.bossDefeated[def.id]) return false;
  state.boss = {
    def, hp: def.hp, maxHp: def.hp, phase: 1, x: 640, y: 300, vx: 1.2,
  };
  addLog(state, `⚠ ${def.name} appears! ${def.taunt}`);
  flash(state, `⚠ BOSS: ${def.name} — click it to spray!`);
  spawnPestWave(state, 2);
  return true;
}

export function unlockZone(state, zoneIndex) {
  const zone = state.zones[zoneIndex];
  if (!zone || zone.unlocked) return false;
  if (state.coins < zone.def.unlock) {
    flash(state, `Need ${zone.def.unlock} coins to open ${zone.def.name}.`);
    return false;
  }
  state.coins -= zone.def.unlock;
  zone.unlocked = true;
  addLog(state, `Unlocked ${zone.def.name}! New beds, richer soil.`);
  return true;
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up || state.upgrades[upgradeId]) return false;
  if (state.coins < up.cost) {
    flash(state, `Need ${up.cost} coins for ${up.name}.`);
    return false;
  }
  state.coins -= up.cost;
  state.upgrades[upgradeId] = true;
  if (upgradeId === 'can2' || upgradeId === 'can3') state.canMax = canMaxFor(state);
  addLog(state, `Bought ${up.name} — ${up.desc}.`);
  return true;
}

export function cookRecipe(state, recipeId) {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return false;
  for (const [cropId, need] of Object.entries(recipe.needs)) {
    if (state.harvest[cropId] < need) {
      flash(state, `Need ${need}× ${cropById(cropId).name} for ${recipe.name}.`);
      return false;
    }
  }
  for (const [cropId, need] of Object.entries(recipe.needs)) state.harvest[cropId] -= need;
  state.coins += recipe.pay;
  state.stats.earned += recipe.pay;
  addLog(state, `Cooked ${recipe.name}! +${recipe.pay} coins.`);
  return true;
}

export function sellHarvest(state, cropId) {
  if (state.harvest[cropId] <= 0) return false;
  const crop = cropById(cropId);
  const price = sellPrice(state, crop);
  state.coins += price;
  state.stats.earned += price;
  state.harvest[cropId] -= 1;
  addLog(state, `Sold 1× ${crop.name} for ${price} coins.`);
  return true;
}

function rollWeather(state) {
  const roll = Math.random();
  const id = roll < 0.45 ? 'sunny' : roll < 0.7 ? 'cloudy' : roll < 0.9 ? 'rain' : 'storm';
  const def = WEATHERS.find((w) => w.id === id);
  state.weather = def.id;
  state.weatherName = def.name;
  return def;
}

export function endDay(state) {
  const weather = rollWeather(state);
  const season = seasonOf(state);
  // Rain and sprinklers water every bed.
  for (const plot of allPlots(state)) {
    let water = weather.water;
    if (state.upgrades.sprinkler && weather.id !== 'rain' && weather.id !== 'storm') water += 15;
    if (state.upgrades.rainbarrel && (weather.id === 'rain' || weather.id === 'storm')) {
      state.can = state.canMax;
    }
    plot.moisture = Math.min(100, plot.moisture + water);
  }
  // Growth: only watered crops grow; pests eat growth.
  for (const plot of unlockedPlots(state)) {
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    plot.moisture = Math.max(0, plot.moisture - crop.water);
    if (plot.pest) {
      plot.growth = Math.max(0, plot.growth - 0.5);
      continue;
    }
    if (plot.moisture <= 20) {
      plot.wilted = plot.stage >= 2;
      continue;
    }
    plot.wilted = false;
    plot.growth += 1;
    const need = growDays(state, crop);
    const stage = plot.growth <= 0 ? 1 : plot.growth < need * 0.4 ? 2 : plot.growth < need ? 3 : 4;
    plot.stage = Math.max(plot.stage, stage);
    if (plot.stage === 4) plot.sparkle = 30;
  }
  // Boss day: day 7 of a boss season summons the boss.
  if (state.day === 7) {
    const def = BOSSES.find((b) => b.season === season.id);
    if (def && !state.bossDefeated[def.id] && !state.boss) summonBoss(state);
  }
  // Pests wander in most nights.
  const pestChance = state.upgrades.scarecrow ? 0.18 : 0.35;
  if (Math.random() < pestChance) spawnPestWave(state, 1 + (Math.random() < 0.3 ? 1 : 0));
  // Advance the calendar.
  state.day += 1;
  state.stats.daysPlayed += 1;
  state.energy = 100;
  state.can = Math.min(state.canMax, state.can + 20);
  if (state.day > SEASONS[state.seasonIndex].days) {
    state.day = 1;
    state.seasonIndex += 1;
    if (state.seasonIndex >= SEASONS.length) {
      state.seasonIndex = 0;
      state.year += 1;
      addLog(state, `Year ${state.year} begins! The vale blooms again.`);
    }
    addLog(state, `${seasonOf(state).name} arrives — ${seasonOf(state).blurb}`);
  } else {
    addLog(state, `Day ${state.day} of ${season.name}. Weather: ${weather.name}.`);
  }
  if (state.year >= 2 && state.seasonIndex === 3 && state.day === 8 && !state.won) {
    state.over = true;
    addLog(state, `The year ends. Final tally: ${state.coins} coins.`);
  }
  return weather;
}

export function refillCan(state) {
  state.can = state.canMax;
  addLog(state, 'Can refilled at the well.');
}
