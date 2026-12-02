// VERDANT VALE — input: mouse clicks and keyboard, mapped to game actions.
// Clicks are resolved through render.js hit-testing so the pointer always
// lands on exactly what the player sees.

import { CROPS } from './config.js';
import { hitTest, SCREEN_PLAY } from './render.js';
import {
  plantSeed, waterPlot, harvestPlot, clearPlot, squashPest, hitBoss,
  buySeed, buyUpgrade, cookRecipe, sellHarvest, unlockZone, endDay,
  refillCan,
} from './world.js';
import { cropById } from './config.js';
import { addLog, flash } from './state.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_END_DAY = 4;

const TOOLS = ['can', 'hoe', 'spray', 'hand'];

export function createInput(canvas, state, hooks) {
  const mouse = { x: -100, y: -100, inside: false };
  let queued = 0;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  function useToolOnPlot(plot) {
    if (plot.pest && (state.tool === 'spray' || state.tool === 'hand')) {
      squashPest(state, plot);
      hooks.onAction('squash');
      return;
    }
    if (state.tool === 'can') {
      if (waterPlot(state, plot)) hooks.onAction('water');
      return;
    }
    if (state.tool === 'hoe') {
      if (plot.crop) {
        clearPlot(state, plot);
        addLog(state, 'Cleared the bed.');
      }
      return;
    }
    if (state.tool === 'hand' || state.tool === 'spray') {
      if (plot.crop && plot.stage >= 4) {
        harvestPlot(state, plot);
        hooks.onAction('harvest');
      } else if (plot.crop) {
        flash(state, 'Not ripe yet — keep watering!');
      } else {
        plantSeed(state, plot);
        hooks.onAction('plant');
      }
      return;
    }
    plantSeed(state, plot);
  }

  function handleClick(point) {
    if (hooks.screen() !== SCREEN_PLAY) {
      queued |= ACTION_CONFIRM;
      return;
    }
    const hit = hitTest(state, point.x, point.y);
    if (!hit) {
      if (state.boss) {
        const dx = point.x - state.boss.x;
        const dy = point.y - 330;
        if (dx * dx + dy * dy < 60 * 60) {
          hitBoss(state);
          hooks.onAction('boss');
        }
      }
      return;
    }
    if (hit.kind === 'plot') {
      const plot = state.zones[hit.zone].plots[hit.plot];
      if (plot.pest && state.tool !== 'can' && state.tool !== 'hoe') {
        squashPest(state, plot);
        hooks.onAction('squash');
        return;
      }
      if (!plot.crop) {
        plantSeed(state, plot);
        hooks.onAction('plant');
      } else {
        useToolOnPlot(plot);
      }
      return;
    }
    if (hit.kind === 'seed') {
      if (state.selectedSeed === hit.crop) buySeed(state, hit.crop, 1);
      else state.selectedSeed = hit.crop;
      hooks.onAction('select');
      return;
    }
    if (hit.kind === 'tool') {
      state.tool = hit.tool;
      return;
    }
    if (hit.kind === 'upgrade') {
      buyUpgrade(state, hit.id);
      hooks.onAction('buy');
      return;
    }
    if (hit.kind === 'recipe') {
      cookRecipe(state, hit.id);
      hooks.onAction('cook');
      return;
    }
    if (hit.kind === 'sell') {
      sellHarvest(state, hit.crop);
      hooks.onAction('sell');
      return;
    }
    if (hit.kind === 'unlock') {
      unlockZone(state, hit.zone);
      return;
    }
    if (hit.kind === 'well') {
      refillCan(state);
      hooks.onAction('refill');
      return;
    }
    if (hit.kind === 'endday') {
      queued |= ACTION_END_DAY;
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    mouse.x = point.x;
    mouse.y = point.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
  });
  canvas.addEventListener('click', (event) => {
    handleClick(canvasPoint(event));
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ') {
      event.preventDefault();
      if (hooks.screen() === SCREEN_PLAY) queued |= ACTION_END_DAY;
      else queued |= ACTION_CONFIRM;
      return;
    }
    if (key === 'escape' || key === 'p') {
      queued |= ACTION_PAUSE;
      return;
    }
    if (hooks.screen() !== SCREEN_PLAY) return;
    if (key >= '1' && key <= '9') {
      const crop = CROPS[Number(key) - 1];
      if (crop) state.selectedSeed = crop.id;
      return;
    }
    if (key === 'c') state.tool = 'can';
    else if (key === 'h') state.tool = 'hoe';
    else if (key === 's') state.tool = 'spray';
    else if (key === 'v') state.tool = 'hand';
    else if (key === 'r') refillCan(state);
    else if (key === 'e') queued |= ACTION_END_DAY;
    else if (key === 'q') {
      const i = CROPS.findIndex((c) => c.id === state.selectedSeed);
      state.selectedSeed = CROPS[(i + CROPS.length - 1) % CROPS.length].id;
    } else if (key === 'w') {
      const i = CROPS.findIndex((c) => c.id === state.selectedSeed);
      state.selectedSeed = CROPS[(i + 1) % CROPS.length].id;
    } else if (key === 'tab') {
      event.preventDefault();
      const i = TOOLS.indexOf(state.tool);
      state.tool = TOOLS[(i + 1) % TOOLS.length];
    }
  });

  function takeActions() {
    const out = queued;
    queued = 0;
    return out;
  }

  return { mouse, takeActions };
}
