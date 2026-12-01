// Sunpetal Hollow — bootstrap: build the garden (fresh, or a staged shot
// from ?shot=N), wire input and sound, and redraw every animation frame.
// Exposes the live state on window for play-testing.

import { CROPS } from './config.js';
import { createSoundKit } from './audio.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { freshGarden } from './world.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const staged = shot === null ? null : stageShot(Number(shot));

const state = staged ?? {
  garden: freshGarden(),
  ui: { tool: 'seed', selected: CROPS[0].id, hovered: -1 },
};

const sounds = createSoundKit(() => state.garden.muted);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

attachInput(canvas, state, sounds);

// For play-tests and debugging: the live garden and ui.
window.__garden = state.garden;
window.__ui = state.ui;
window.__state = state;

function frame(time) {
  drawGame(ctx, state.garden, state.ui, time);
  // Keep the test hooks pointing at the live objects (restart swaps them).
  window.__garden = state.garden;
  window.__ui = state.ui;
  window.__ready = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
