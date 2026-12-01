// Sunpetal Hollow — the garden rules: state, planting, watering, growth,
// weeds, harvest, buying, selling and ending the day. Pure functions over a
// plain garden object, so the staged screenshots can drive the same rules
// the player plays with.

import { CROPS, PLOT_COUNT, YEAR_DAYS, cropById, seasonOf, sellValue } from './config.js';
import { roll } from './random.js';

const START_COINS = 40;

/** A fresh plot: empty, dry, no weed, nothing grown. */
export function freshPlot() {
  return { crop: null, growth: 0, water: 0, weed: false, plantedSeason: null };
}

/** A fresh garden: day 1, 40 coins, sunny, the starter pouch. */
export function freshGarden() {
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = 2;
  seeds.starcarrot = 4;
  seeds.sunpetal = 3;
  return {
    day: 1,
    coins: START_COINS,
    weather: 'sunny',
    plots: Array.from({ length: PLOT_COUNT }, freshPlot),
    seeds,
    basket: {},
    message: 'Welcome to Sunpetal Hollow! Pick a seed, then click a bed to plant it.',
    score: 0,
    yearOver: false,
    harvestedTotal: 0,
    plantedTotal: 0,
    muted: false,
  };
}

/** Watered days a crop needs before it is ready. A favourite-season planting shaves one day, never below one. */
export function neededDays(crop, plantedSeasonId) {
  if (crop.favourite === plantedSeasonId) return Math.max(1, crop.stages - 1);
  return crop.stages;
}

/** Whether a plot's crop is ready to pick. */
export function isReady(plot) {
  if (!plot.crop) return false;
  return plot.growth >= neededDays(cropById(plot.crop), plot.plantedSeason);
}

/** Stage label for a plot's tooltip line. */
export function stageLabel(plot) {
  if (!plot.crop) return 'Empty';
  const crop = cropById(plot.crop);
  const need = neededDays(crop, plot.plantedSeason);
  if (plot.growth <= 0) return 'Seed';
  if (plot.growth < need / 2) return 'Sprout';
  if (plot.growth < need) return 'Growing';
  return 'Ready!';
}

/** The score the top bar shows while the year is still running. */
export function liveScore(garden) {
  return garden.coins + garden.harvestedTotal * 2;
}

/** What the whole basket is worth at today's prices. */
export function basketValue(garden) {
  const { season } = seasonOf(garden.day);
  let total = 0;
  for (const [id, count] of Object.entries(garden.basket)) {
    total += sellValue(cropById(id), season.id) * count;
  }
  return total;
}

/** How many of a crop the basket holds. */
export function basketCount(garden, cropId) {
  return garden.basket[cropId] ?? 0;
}

/** Plant a seed into an empty plot. Returns true on success. */
export function plant(garden, plotIndex, cropId) {
  const plot = garden.plots[plotIndex];
  const crop = cropById(cropId);
  if (!plot || !crop) return false;
  if (plot.crop) {
    garden.message = 'That bed is already planted — pick another bed.';
    return false;
  }
  if ((garden.seeds[cropId] ?? 0) <= 0) {
    garden.message = `No ${crop.name} seeds left — click the seed card again to buy one.`;
    return false;
  }
  garden.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.water = 30;
  plot.weed = false;
  plot.plantedSeason = seasonOf(garden.day).season.id;
  garden.plantedTotal += 1;
  garden.message = `Planted a ${crop.name} seed. Keep it watered!`;
  return true;
}

/** Water a plot: full soak, and any weed on it is washed away. */
export function water(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot) return;
  const hadWeed = plot.weed;
  plot.water = 100;
  plot.weed = false;
  if (!plot.crop) {
    garden.message = hadWeed
      ? 'Watered the soil and washed the weed away. Ready for a seed.'
      : 'Watered the soil. Ready for a seed.';
    return;
  }
  const crop = cropById(plot.crop);
  garden.message = hadWeed
    ? `Watered the ${crop.name} and washed the weed away!`
    : `Watered the ${crop.name}. It will grow tonight.`;
}

/** Pick a ready crop. Returns the crop, or null when nothing is ready. */
export function harvest(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot || !plot.crop || !isReady(plot)) return null;
  const crop = cropById(plot.crop);
  garden.basket[crop.id] = (garden.basket[crop.id] ?? 0) + 1;
  garden.harvestedTotal += 1;
  garden.plots[plotIndex] = freshPlot();
  garden.message = `Picked a ${crop.name}! ${garden.basket[crop.id]} in the basket.`;
  return crop;
}

/** Buy one seed of a crop. Returns true when the purse could afford it. */
export function buySeed(garden, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (garden.coins < crop.seedCost) {
    garden.message = `Not enough coins for a ${crop.name} seed — it costs ${crop.seedCost}c.`;
    return false;
  }
  garden.coins -= crop.seedCost;
  garden.seeds[cropId] = (garden.seeds[cropId] ?? 0) + 1;
  garden.message = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

/** Sell the whole basket at today's prices. Returns the coins earned. */
export function sellBasket(garden) {
  const total = basketValue(garden);
  if (total <= 0) {
    garden.message = 'The basket is empty — harvest something first.';
    return 0;
  }
  garden.coins += total;
  garden.basket = {};
  garden.message = `Sold the harvest for ${total} coins!`;
  return total;
}

/** One night passes: growth, weeds, water, then a new day (or the year ends). */
export function endDay(garden, randomSource) {
  if (garden.yearOver) return;
  for (const plot of garden.plots) {
    if (plot.crop) {
      const need = neededDays(cropById(plot.crop), plot.plantedSeason);
      if (plot.water >= 50 && plot.growth < need) plot.growth += 1;
      if (plot.weed) plot.growth = Math.max(0, plot.growth - 1);
      plot.water = Math.max(0, plot.water - 60);
    } else {
      plot.water = Math.max(0, plot.water - 40);
    }
  }
  // Fresh weeds sprout overnight, planted beds included.
  for (const plot of garden.plots) {
    if (roll(randomSource) < 0.12) plot.weed = true;
  }
  garden.day += 1;
  if (garden.day > YEAR_DAYS) {
    garden.yearOver = true;
    garden.score = garden.coins + basketValue(garden) + garden.harvestedTotal * 2;
    garden.message = `The year is over! Final score: ${garden.score}. Press R to garden again.`;
    return;
  }
  const weatherRoll = roll(randomSource);
  const next = seasonOf(garden.day);
  if (weatherRoll < 0.3) {
    garden.weather = 'rainy';
    for (const plot of garden.plots) plot.water = 100;
    garden.message = `Day ${garden.day} — rain fell overnight and every bed is watered!`;
  } else if (weatherRoll < 0.45) {
    garden.weather = 'cloudy';
    garden.message = `Day ${garden.day} — ${next.season.name}, cloudy skies.`;
  } else {
    garden.weather = 'sunny';
    garden.message = `Day ${garden.day} — ${next.season.name}, a sunny morning.`;
  }
}

/** Start a new year, keeping nothing from the old one. */
export function restartGarden() {
  return freshGarden();
}
