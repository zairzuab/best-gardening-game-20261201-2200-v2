// Sunpetal Hollow — staged screenshots. Each `?shot=N` plays the real rules
// forward from a fresh garden with a fixed LCG (seed 20261201), then tops
// the beds up to a fixed spread, so the same shot always draws the same
// frame. Any other ?shot value behaves as shot 1.

import { CROPS, seasonOf } from './config.js';
import { makeLcg } from './random.js';
import { endDay, freshGarden, plant } from './world.js';

/** Set one plot to a crop at a given growth, fully watered, no weed. */
function setPlot(garden, index, cropId, growth) {
  const plot = garden.plots[index];
  plot.crop = cropId;
  plot.growth = growth;
  plot.water = 100;
  plot.weed = false;
  plot.plantedSeason = seasonOf(garden.day).season.id;
}

/** Apply a spread of [plot, crop, growth] triples to a garden. */
function applySpread(garden, spread) {
  for (const [index, cropId, growth] of spread) setPlot(garden, index, cropId, growth);
}

/** Fill the basket and the counters from a [crop, count] list. */
function setBasket(garden, entries, harvestedTotal, plantedTotal) {
  garden.basket = {};
  for (const [cropId, count] of entries) garden.basket[cropId] = count;
  garden.harvestedTotal = harvestedTotal;
  garden.plantedTotal = plantedTotal;
}

function shotOne() {
  const garden = freshGarden();
  const rng = makeLcg(20261201);
  // Day 1: plant four beds, then play three real days forward.
  plant(garden, 0, 'sunpetal');
  plant(garden, 1, 'starcarrot');
  plant(garden, 2, 'moonberry');
  plant(garden, 3, 'sunpetal');
  endDay(garden, rng);
  endDay(garden, rng);
  endDay(garden, rng);
  // Top the beds up to the cover spread (spring, day 4).
  applySpread(garden, [
    [0, 'sunpetal', 2], [1, 'starcarrot', 2], [2, 'moonberry', 1],
    [3, 'sunpetal', 3], [4, 'starcarrot', 1], [5, 'moonberry', 2],
    [6, 'sunpetal', 1], [7, 'starcarrot', 2], [8, 'moonberry', 3],
    [9, 'sunpetal', 2], [10, 'starcarrot', 0], [11, 'dewmelon', 1],
  ]);
  garden.day = 4;
  garden.coins = 52;
  garden.weather = 'sunny';
  garden.message = 'Spring in Sunpetal Hollow — water the sprouts and watch them grow!';
  return {
    garden,
    ui: { tool: 'can', selected: 'sunpetal', hovered: 3 },
  };
}

function shotTwo() {
  const garden = freshGarden();
  garden.day = 13;
  garden.coins = 86;
  garden.weather = 'sunny';
  applySpread(garden, [
    [0, 'moonberry', 4], [1, 'moonberry', 4], [2, 'dewmelon', 5],
    [3, 'dewmelon', 3], [4, 'sunpetal', 3], [5, 'sunpetal', 2],
    [6, 'starcarrot', 2], [7, 'starcarrot', 1], [8, 'moonberry', 2],
    [9, 'dewmelon', 4], [10, 'sunpetal', 3], [11, 'cloudbean', 2],
  ]);
  setBasket(garden, [['moonberry', 5], ['sunpetal', 4], ['starcarrot', 6]], 15, 12);
  garden.message = 'Summer is ripe! Pick the READY crops, then sell the basket.';
  return {
    garden,
    ui: { tool: 'can', selected: 'moonberry', hovered: 0 },
  };
}

function shotThree() {
  const garden = freshGarden();
  garden.day = 24;
  garden.coins = 148;
  garden.weather = 'sunny';
  applySpread(garden, [
    [0, 'emberpumpkin', 6], [1, 'emberpumpkin', 5], [2, 'emberpumpkin', 6],
    [3, 'moonberry', 4], [4, 'sunpetal', 3], [5, 'dewmelon', 5],
    [6, 'starcarrot', 2], [7, 'cloudbean', 3], [8, 'emberpumpkin', 4],
    [9, 'sunpetal', 1], [10, 'starcarrot', 2], [11, 'moonberry', 3],
  ]);
  setBasket(
    garden,
    [['emberpumpkin', 4], ['dewmelon', 3], ['moonberry', 6], ['starcarrot', 8]],
    34, 36,
  );
  garden.message = 'Autumn gold! Pumpkins love this season — sell them for a bonus.';
  return {
    garden,
    ui: { tool: 'harvest', selected: 'emberpumpkin', hovered: 0 },
  };
}

function shotFour() {
  const garden = freshGarden();
  garden.day = 33;
  garden.coins = 210;
  garden.weather = 'cloudy';
  applySpread(garden, [
    [0, 'cloudbean', 4], [1, 'cloudbean', 3], [2, 'cloudbean', 4],
    [3, 'sunpetal', 2], [4, 'starcarrot', 1], [5, 'cloudbean', 2],
    [6, 'moonberry', 3], [7, 'cloudbean', 4], [8, 'starcarrot', 2],
    [9, 'cloudbean', 1], [10, 'sunpetal', 3], [11, 'cloudbean', 3],
  ]);
  setBasket(garden, [['cloudbean', 7], ['emberpumpkin', 2]], 52, 58);
  garden.message = 'Winter holds the garden — only cloudbeans shrug off the frost.';
  return {
    garden,
    ui: { tool: 'can', selected: 'cloudbean', hovered: 0 },
  };
}

const SHOTS = { 1: shotOne, 2: shotTwo, 3: shotThree, 4: shotFour };

/** Stage shot N (1..4); anything else behaves as shot 1. */
export function stageShot(n) {
  const build = SHOTS[n] ?? SHOTS[1];
  return build();
}

/** The crop ids, in pouch order, for the input layer. */
export function cropOrder() {
  return CROPS.map((c) => c.id);
}
