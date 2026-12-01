// Crop and season definitions for Sunny Plot.
// Each crop pays off on its own schedule: fast and cheap, or slow and rich. Every season
// favours one crop, so the real choice is what to plant now versus what the season rewards.
export const CROPS = [
  {
    id: 'sproutbean',
    name: 'Sproutbean',
    daysToGrow: 2,
    seedPrice: 3,
    sellPrice: 8,
    season: 'Spring',
    sproutColor: '#7ed957',
    leafColor: '#3f9e4d',
    fruitColor: '#a8e063',
    blurb: 'Quick and steady, 2 days',
  },
  {
    id: 'rainleaf',
    name: 'Rainleaf',
    daysToGrow: 2,
    seedPrice: 4,
    sellPrice: 10,
    season: 'Spring',
    sproutColor: '#5fd3c0',
    leafColor: '#1f9d8a',
    fruitColor: '#7fe8d4',
    blurb: 'Loves spring rain, 2 days',
  },
  {
    id: 'sunmelon',
    name: 'Sunmelon',
    daysToGrow: 3,
    seedPrice: 6,
    sellPrice: 18,
    season: 'Summer',
    sproutColor: '#ffd93b',
    leafColor: '#2f9e44',
    fruitColor: '#ff9f1c',
    blurb: 'Summer favourite, 3 days',
  },
  {
    id: 'frostcarrot',
    name: 'Frostcarrot',
    daysToGrow: 3,
    seedPrice: 5,
    sellPrice: 15,
    season: 'Winter',
    sproutColor: '#8ecae6',
    leafColor: '#2a7f62',
    fruitColor: '#ff7b2f',
    blurb: 'Sweet after frost, 3 days',
  },
  {
    id: 'moonberry',
    name: 'Moonberry',
    daysToGrow: 4,
    seedPrice: 8,
    sellPrice: 26,
    season: 'Autumn',
    sproutColor: '#c77dff',
    leafColor: '#5a189a',
    fruitColor: '#9d4edd',
    blurb: 'Autumn favourite, 4 days',
  },
  {
    id: 'goldpumpkin',
    name: 'Goldpumpkin',
    daysToGrow: 5,
    seedPrice: 12,
    sellPrice: 40,
    season: 'Autumn',
    sproutColor: '#ffb703',
    leafColor: '#2d6a4f',
    fruitColor: '#fb8500',
    blurb: 'Slow, heavy, golden, 5 days',
  },
];

/** Look a crop up by its id. */
export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? CROPS[0];
}

/** The crop this season favours: it grows one extra stage a day and sells for half again. */
export function seasonFavouriteCrop(seasonName) {
  return CROPS.find((crop) => crop.season === seasonName) ?? CROPS[0];
}

/** Growth stage 0..3 from days grown and the crop's schedule (0 sprout, 1 growing, 2 mature, 3 ready). */
export function growthStage(crop, daysGrown) {
  if (daysGrown >= crop.daysToGrow) return 3;
  if (daysGrown >= Math.ceil((crop.daysToGrow * 2) / 3)) return 2;
  if (daysGrown >= 1) return 1;
  return 0;
}

/** Coins one harvested crop sells for, with the season bonus applied. */
export function harvestValue(crop, seasonName) {
  const bonus = crop.season === seasonName ? 1.5 : 1;
  return Math.round(crop.sellPrice * bonus);
}
