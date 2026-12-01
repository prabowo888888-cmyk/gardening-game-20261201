// The garden's state and rules: plots, moisture, seasons, coins, seeds and harvest.
// Nothing here draws anything; render.js reads this state, input.js calls these actions.
import {
  GOAL_COINS,
  GOAL_DAY,
  MOISTURE_DECAY_PER_DAY,
  PLOT_COLUMNS,
  PLOT_ROWS,
  SEASONS,
  SEASON_LENGTH_DAYS,
  STARTING_COINS,
  WATER_AMOUNT,
} from './config.js';
import { CROPS, cropById, growthStage, harvestValue, seasonFavouriteCrop } from './crops.js';

export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';

export const PLOT_COUNT = PLOT_COLUMNS * PLOT_ROWS;

/** A fresh garden: twelve empty plots, a starter purse and a few seeds of each kind. */
export function createWorld() {
  const plots = [];
  for (let index = 0; index < PLOT_COUNT; index += 1) {
    plots.push({ cropId: null, daysGrown: 0, moisture: 0, sparkle: 0 });
  }
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = 2;
  const harvest = {};
  for (const crop of CROPS) harvest[crop.id] = 0;
  return {
    day: 1,
    coins: STARTING_COINS,
    plots,
    seeds,
    harvest,
    selectedCropId: 'sproutbean',
    tool: TOOL_WATER,
    shopOpen: false,
    message: 'Welcome to Sunny Plot! Water a plot, then plant a seed.',
    messageTime: 0,
    totalEarned: 0,
    totalHarvested: 0,
    lastEndDaySummary: '',
  };
}

/** The season name for a day number (8 days per season, cycling Spring to Winter). */
export function seasonForDay(day) {
  const seasonIndex = Math.floor((day - 1) / SEASON_LENGTH_DAYS) % SEASONS.length;
  return SEASONS[seasonIndex];
}

/** Day within the current season, 1..8. */
export function dayInSeason(day) {
  return ((day - 1) % SEASON_LENGTH_DAYS) + 1;
}

/** Season number (1..4) for the calendar strip. */
export function seasonIndexForDay(day) {
  return Math.floor((day - 1) / SEASON_LENGTH_DAYS) % SEASONS.length;
}

/** Is this plot's crop ready to pick? */
export function plotIsReady(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot.cropId) return false;
  return growthStage(cropById(plot.cropId), plot.daysGrown) === 3;
}

/** Plant the selected seed in an empty plot. Returns a message for the player. */
export function plantSeed(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (plot.cropId) return 'That plot is already planted.';
  const crop = cropById(world.selectedCropId);
  if ((world.seeds[crop.id] ?? 0) <= 0) return `No ${crop.name} seeds left — buy more in the shop (B).`;
  world.seeds[crop.id] -= 1;
  plot.cropId = crop.id;
  plot.daysGrown = 0;
  plot.moisture = Math.max(plot.moisture, 40);
  plot.sparkle = 1;
  world.message = `Planted ${crop.name} — water it every day so it grows.`;
  return world.message;
}

/** Water a plot: soil soaks up to full, and a watered plot grows overnight. */
export function waterPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot.cropId) {
    plot.moisture = WATER_AMOUNT;
    world.message = 'Soil watered. Plant a seed here and it will grow overnight.';
    return world.message;
  }
  plot.moisture = WATER_AMOUNT;
  plot.sparkle = 1;
  const crop = cropById(plot.cropId);
  world.message = `Watered the ${crop.name}. It will grow overnight.`;
  return world.message;
}

/** Pick a ready crop into the harvest basket. Returns a message for the player. */
export function harvestPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot.cropId) return 'Nothing grows here yet.';
  const crop = cropById(plot.cropId);
  if (growthStage(crop, plot.daysGrown) < 3) {
    return `${crop.name} is not ripe yet — keep watering it.`;
  }
  world.harvest[crop.id] = (world.harvest[crop.id] ?? 0) + 1;
  world.totalHarvested += 1;
  plot.cropId = null;
  plot.daysGrown = 0;
  plot.moisture = 30;
  plot.sparkle = 1;
  world.message = `Harvested a ${crop.name}! Sell it from the basket for coins.`;
  return world.message;
}

/** Buy one seed of a crop, if the purse allows it. */
export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (world.coins < crop.seedPrice) return `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`;
  world.coins -= crop.seedPrice;
  world.seeds[crop.id] = (world.seeds[crop.id] ?? 0) + 1;
  world.message = `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
  return world.message;
}

/** Sell everything in the harvest basket. Returns the coins earned. */
export function sellHarvest(world) {
  const season = seasonForDay(world.day);
  let earned = 0;
  let count = 0;
  for (const crop of CROPS) {
    const amount = world.harvest[crop.id] ?? 0;
    if (amount > 0) {
      earned += amount * harvestValue(crop, season);
      count += amount;
      world.harvest[crop.id] = 0;
    }
  }
  if (count === 0) return 0;
  world.coins += earned;
  world.totalEarned += earned;
  world.message = `Sold ${count} harvest for ${earned} coins!`;
  return earned;
}

/** Coins the whole harvest basket is worth right now. */
export function harvestBasketValue(world) {
  const season = seasonForDay(world.day);
  let value = 0;
  for (const crop of CROPS) value += (world.harvest[crop.id] ?? 0) * harvestValue(crop, season);
  return value;
}

/** End the day: watered crops grow (the season favourite grows an extra stage), soil dries a little. */
export function endDay(world) {
  const season = seasonForDay(world.day);
  const favourite = seasonFavouriteCrop(season);
  let grew = 0;
  let ready = 0;
  let thirsty = 0;
  for (const plot of world.plots) {
    if (!plot.cropId) {
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY_PER_DAY);
      continue;
    }
    const crop = cropById(plot.cropId);
    if (plot.moisture > 0) {
      plot.daysGrown += plot.cropId === favourite.id ? 2 : 1;
      grew += 1;
      if (growthStage(crop, plot.daysGrown) === 3) ready += 1;
    } else {
      thirsty += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY_PER_DAY);
  }
  world.day += 1;
  const newSeason = seasonForDay(world.day);
  let summary = `Day ${world.day}: ${grew} crop${grew === 1 ? '' : 's'} grew, ${ready} ripe.`;
  if (thirsty > 0) summary += ` ${thirsty} thirsty — water them!`;
  if (newSeason !== season) summary += ` ${newSeason} begins — ${seasonFavouriteCrop(newSeason).name} is favoured now!`;
  world.lastEndDaySummary = summary;
  world.message = summary;
  return summary;
}

/** Has the player reached the goal? Earned coins only — the purse includes the starter 40c. */
export function goalReached(world) {
  return world.totalEarned >= GOAL_COINS;
}

/** Short goal line for the HUD. */
export function goalLine(world) {
  const progress = Math.min(world.totalEarned, GOAL_COINS);
  return `Goal: earn ${GOAL_COINS}c by Day ${GOAL_DAY} — ${progress}/${GOAL_COINS}c`;
}
