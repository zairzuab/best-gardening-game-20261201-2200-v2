// Sunpetal Hollow — input: mouse clicks and keyboard, scaled from the
// displayed canvas rectangle to the 1280×800 view. Click priority: End Day
// → Sell → mute toggle → tool buttons → seed card → bed.

import { CROPS, plotAt, seedCardRect } from './config.js';
import {
  buySeed, endDay, harvest, plant, restartGarden, sellBasket, water,
} from './world.js';

const END_DAY = { x: 860, y: 10, w: 130, h: 36 };
const SELL = { x: 1000, y: 10, w: 150, h: 36 };
const MUTE = { x: 1160, y: 10, w: 110, h: 36 };
const TOOL_BUTTONS = [
  { id: 'seed', x: 924, y: 512, w: 100, h: 40 },
  { id: 'can', x: 1032, y: 512, w: 100, h: 40 },
  { id: 'harvest', x: 1140, y: 512, w: 100, h: 40 },
];

const inside = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

/** Canvas point (1280×800 space) from a pointer event on the canvas. */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

/**
 * Wire the canvas and the keyboard to a garden. `state` holds the live
 * garden and ui objects (replaced wholesale on restart); `sounds` is the
 * audio kit. Returns a function that swaps in a fresh garden.
 */
export function attachInput(canvas, state, sounds) {
  const click = (event) => {
    const { x, y } = canvasPoint(canvas, event);
    const garden = state.garden;
    const ui = state.ui;
    if (garden.yearOver) return;
    if (inside(x, y, END_DAY)) {
      endDay(garden);
      sounds.day();
      return;
    }
    if (inside(x, y, SELL)) {
      if (sellBasket(garden) > 0) sounds.coin();
      else sounds.error();
      return;
    }
    if (inside(x, y, MUTE)) {
      garden.muted = !garden.muted;
      return;
    }
    for (const button of TOOL_BUTTONS) {
      if (inside(x, y, button)) {
        ui.tool = button.id;
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i++) {
      const card = seedCardRect(i);
      if (inside(x, y, card)) {
        const cropId = CROPS[i].id;
        if (ui.selected === cropId && ui.tool === 'seed') {
          if (buySeed(garden, cropId)) sounds.coin();
          else sounds.error();
        } else {
          ui.selected = cropId;
          ui.tool = 'seed';
        }
        return;
      }
    }
    const plot = plotAt(x, y);
    if (plot < 0) return;
    if (ui.tool === 'can') {
      water(garden, plot);
      sounds.water();
    } else if (ui.tool === 'harvest') {
      if (harvest(garden, plot)) sounds.harvest();
      else {
        garden.message = 'Nothing ready to pick on that bed yet.';
        sounds.error();
      }
    } else if (plant(garden, plot, ui.selected)) {
      sounds.plant();
    } else {
      sounds.error();
    }
  };

  const key = (event) => {
    const garden = state.garden;
    const ui = state.ui;
    const k = event.key.toLowerCase();
    if (k === ' ' || k === 'enter' || k.startsWith('arrow')) event.preventDefault();
    if (k >= '1' && k <= '6') {
      ui.selected = CROPS[Number(k) - 1].id;
      ui.tool = 'seed';
      return;
    }
    if (k === 'w' || k === 'q') {
      ui.tool = 'can';
      return;
    }
    if (k === 'e' || k === 'h') {
      ui.tool = 'harvest';
      return;
    }
    if (k === 'm') {
      garden.muted = !garden.muted;
      return;
    }
    if (k === 'r') {
      state.garden = restartGarden();
      state.ui = { tool: 'seed', selected: CROPS[0].id, hovered: -1 };
      return;
    }
    if (garden.yearOver) return;
    if (k === ' ' || k === 'enter') {
      endDay(garden);
      sounds.day();
      return;
    }
    if (k === 's') {
      if (sellBasket(garden) > 0) sounds.coin();
      else sounds.error();
    }
  };

  const hover = (event) => {
    const { x, y } = canvasPoint(canvas, event);
    state.ui.hovered = plotAt(x, y);
  };

  canvas.addEventListener('click', click);
  canvas.addEventListener('mousemove', hover);
  window.addEventListener('keydown', key);
}
