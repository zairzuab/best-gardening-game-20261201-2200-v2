// Sunpetal Hollow — static data: the six crops, the four seasons and the
// layout numbers the renderer and the rules share. Nothing here changes at
// run time; the garden state lives in world.js.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const YEAR_DAYS = 40;
export const PLOT_COUNT = 12;
export const GRID_COLS = 4;
export const GRID_ROWS = 3;

export const BED_W = 196;
export const BED_H = 148;
export const BED_GAP_X = 18;
export const BED_GAP_Y = 14;
export const BED_ORIGIN_X = 36;
export const BED_ORIGIN_Y = 122;

export const CROPS = [
  {
    id: 'starcarrot', name: 'Star Carrot', short: 'Carrot',
    seedCost: 3, sellPrice: 8, stages: 2, favourite: 'spring',
    colour: '#ff8c42', leaf: '#5da24a',
    blurb: 'Quick and cheerful. Ready in two watered days.',
  },
  {
    id: 'sunpetal', name: 'Sunpetal', short: 'Sunpetal',
    seedCost: 5, sellPrice: 14, stages: 3, favourite: 'spring',
    colour: '#ffd23f', leaf: '#4c9a3f',
    blurb: 'A golden bloom that follows the morning sun.',
  },
  {
    id: 'moonberry', name: 'Moonberry', short: 'Moonberry',
    seedCost: 6, sellPrice: 18, stages: 4, favourite: 'summer',
    colour: '#8e6cc8', leaf: '#3f7d5a',
    blurb: 'Plump violet berries that ripen under summer moons.',
  },
  {
    id: 'dewmelon', name: 'Dewmelon', short: 'Dewmelon',
    seedCost: 8, sellPrice: 24, stages: 5, favourite: 'summer',
    colour: '#3fae8a', leaf: '#2f7d4f',
    blurb: 'Heavy and sweet, thirsty in the summer heat.',
  },
  {
    id: 'emberpumpkin', name: 'Ember Pumpkin', short: 'Pumpkin',
    seedCost: 10, sellPrice: 34, stages: 6, favourite: 'autumn',
    colour: '#e86a1c', leaf: '#6a8f3c',
    blurb: 'Slow, huge, and worth the wait when autumn comes.',
  },
  {
    id: 'cloudbean', name: 'Cloudbean', short: 'Cloudbean',
    seedCost: 7, sellPrice: 20, stages: 4, favourite: 'winter',
    colour: '#eef3f7', leaf: '#5b8a6a',
    blurb: 'The only crop that shrugs off winter frost.',
  },
];

export const cropById = (id) => CROPS.find((c) => c.id === id) ?? null;

export const SEASONS = [
  {
    id: 'spring', name: 'Spring',
    skyTop: '#bfe8ff', skyBottom: '#e8f7d9',
    grass: '#7cc46a', accent: '#ff8fb3',
  },
  {
    id: 'summer', name: 'Summer',
    skyTop: '#8fd4ff', skyBottom: '#fff3b0',
    grass: '#5fb84f', accent: '#ffb703',
  },
  {
    id: 'autumn', name: 'Autumn',
    skyTop: '#ffd9a0', skyBottom: '#ffe9c9',
    grass: '#a8a04e', accent: '#e86a1c',
  },
  {
    id: 'winter', name: 'Winter',
    skyTop: '#dfe9f5', skyBottom: '#f4f8ff',
    grass: '#9db8a4', accent: '#7fb3d5',
  },
];

/** The season a day belongs to, with the day's number inside that season. */
export function seasonOf(day) {
  const index = Math.min(SEASONS.length - 1, Math.max(0, Math.floor((day - 1) / 10)));
  return { season: SEASONS[index], index, dayInSeason: day - index * 10 };
}

/** Today's sell value of a crop: its price, +4 in its favourite season. */
export function sellValue(crop, seasonId) {
  return crop.sellPrice + (crop.favourite === seasonId ? 4 : 0);
}

/** Bed rectangle (canvas pixels) for a plot index, 0..11, row-major. */
export function bedRect(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return {
    x: BED_ORIGIN_X + col * (BED_W + BED_GAP_X),
    y: BED_ORIGIN_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

/** Plot index under a canvas point, or -1. */
export function plotAt(x, y) {
  for (let i = 0; i < PLOT_COUNT; i++) {
    const r = bedRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

/** Seed-card rectangle for crop index i (0..5). */
export function seedCardRect(i) {
  return { x: 52 + i * 122, y: 676, w: 112, h: 92 };
}
