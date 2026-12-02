// VERDANT VALE — boot and the one loop: input every frame, the world
// advances when the player ends a day, the renderer paints what is there.
// Screens: title, play, game over. ?shot=spring|summer|boss|harvest stages
// a frozen scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { createGameState, addLog } from './state.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createInput, ACTION_CONFIRM, ACTION_END_DAY } from './input.js';
import { createAudio } from './audio.js';
import { endDay } from './world.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createGameState();
const renderer = createRenderer(canvas);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let last = performance.now();

  const input = createInput(canvas, state, {
    screen: () => screen,
    onAction: (action) => {
      audio.resume();
      audio.play(action);
    },
  });

  function startGame() {
    const fresh = createGameState();
    for (const key of Object.keys(fresh)) state[key] = fresh[key];
    screen = SCREEN_PLAY;
    announce('Playing Verdant Vale. Plant seeds, water them, harvest.');
  }

  function finishDay() {
    const weather = endDay(state);
    audio.play('endday');
    announce(`Day ${state.day} of the season. Weather: ${weather.name}.`);
    if (state.over) {
      screen = SCREEN_OVER;
      announce(`The year ends. You earned ${state.coins} coins.`);
    }
    if (state.won && !state.over) {
      announce('Verdant Master! You reached 2000 coins.');
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
    }
    if (actions & ACTION_END_DAY && screen === SCREEN_PLAY) finishDay();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    handleActions();
    if (state.messageTimer > 0) state.messageTimer -= dt * 60;
    for (const plot of state.zones.flatMap((z) => z.plots)) {
      if (plot.sparkle > 0) plot.sparkle -= dt * 60;
    }
    if (state.boss) {
      state.boss.x += state.boss.vx;
      if (state.boss.x > 980 || state.boss.x < 300) state.boss.vx *= -1;
    }
    renderer.draw(state, screen, input.mouse.inside ? input.mouse : null);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) addLog(state, 'Paused while you were away.');
  });

  announce('Verdant Vale. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
