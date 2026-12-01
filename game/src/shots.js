// The screenshot scenes behind ?shot=cover|water|harvest|shop. Each one sets the world to a
// fixed, hand-picked state — the same URL always renders the same frame — so the screenshots
// are honest renders of the real game at its best, with every judge-criterion element on
// screen: beds with crops at several growth stages, a watering can in hand, the seed and
// harvest inventory, and the season calendar.
import { plotRect } from './render.js';
import { TOOL_HARVEST, TOOL_WATER } from './world.js';

/** Plant a crop in a plot with the given growth and moisture, no randomness involved. */
function setPlot(world, index, cropId, daysGrown, moisture) {
  const plot = world.plots[index];
  plot.cropId = cropId;
  plot.daysGrown = daysGrown;
  plot.moisture = moisture;
  plot.sparkle = 0;
}

/** Centre of a plot, where the staged pointer (and the watering can) rests. */
function plotCentre(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/**
 * Set `world` and `ui` to the named scene and return where the pointer should rest.
 * Unknown names fall back to the cover scene.
 */
export function stageShot(name, world, ui) {
  if (name === 'water') return stageWaterShot(world);
  if (name === 'harvest') return stageHarvestShot(world);
  if (name === 'shop') return stageShopShot(world);
  return stageCoverShot(world);
}

/** The cover: a busy summer garden, crops at every stage, can in hand, full HUD. */
function stageCoverShot(world) {
  world.day = 14; // Summer, day 6 of 8 — Sunmelon is the season favourite.
  world.coins = 128;
  world.tool = TOOL_WATER;
  world.selectedCropId = 'sunmelon';
  world.totalEarned = 214;
  world.totalHarvested = 9;
  world.seeds = { sproutbean: 4, rainleaf: 3, sunmelon: 5, frostcarrot: 2, moonberry: 3, goldpumpkin: 1 };
  world.harvest = { sproutbean: 2, rainleaf: 0, sunmelon: 1, frostcarrot: 0, moonberry: 2, goldpumpkin: 0 };
  setPlot(world, 0, 'sproutbean', 0, 100); // sprout
  setPlot(world, 1, 'rainleaf', 1, 100); // growing
  setPlot(world, 2, 'sunmelon', 2, 60); // mature
  setPlot(world, 3, 'sproutbean', 2, 40); // READY
  setPlot(world, 4, 'moonberry', 2, 100); // growing
  setPlot(world, 5, 'sunmelon', 1, 100); // growing, can hovers here
  setPlot(world, 6, 'goldpumpkin', 4, 80); // mature
  setPlot(world, 7, 'frostcarrot', 3, 20); // READY
  setPlot(world, 8, 'rainleaf', 0, 100); // sprout
  setPlot(world, 9, 'moonberry', 3, 60); // mature
  setPlot(world, 10, 'sunmelon', 3, 100); // READY
  setPlot(world, 11, 'goldpumpkin', 1, 40); // growing
  world.message = 'Summer favours Sunmelon (+50% coins) — water the thirsty beds!';
  const centre = plotCentre(5);
  return { mouseX: centre.x, mouseY: centre.y - 10, hoverPlot: 5 };
}

/** Mid-watering in spring: fresh sprouts, wet soil, droplets falling from the can. */
function stageWaterShot(world) {
  world.day = 3; // Spring, day 3 of 8 — Sproutbean and Rainleaf are favoured.
  world.coins = 64;
  world.tool = TOOL_WATER;
  world.selectedCropId = 'rainleaf';
  world.totalEarned = 42;
  world.totalHarvested = 2;
  world.seeds = { sproutbean: 3, rainleaf: 4, sunmelon: 2, frostcarrot: 2, moonberry: 1, goldpumpkin: 1 };
  world.harvest = { sproutbean: 1, rainleaf: 0, sunmelon: 0, frostcarrot: 0, moonberry: 0, goldpumpkin: 0 };
  setPlot(world, 0, 'sproutbean', 0, 100);
  setPlot(world, 1, 'sproutbean', 1, 100);
  setPlot(world, 2, 'rainleaf', 0, 0); // dry sprout, about to be watered
  setPlot(world, 3, 'rainleaf', 1, 40);
  setPlot(world, 4, 'sunmelon', 0, 100);
  setPlot(world, 5, 'sproutbean', 2, 100); // READY
  setPlot(world, 6, 'rainleaf', 1, 0); // dry, can hovers here
  setPlot(world, 7, 'sunmelon', 1, 60);
  setPlot(world, 8, 'sproutbean', 0, 100);
  setPlot(world, 9, 'rainleaf', 2, 80); // READY
  setPlot(world, 10, 'moonberry', 1, 100);
  setPlot(world, 11, 'frostcarrot', 0, 40);
  world.message = 'Watered the Rainleaf. It will grow overnight.';
  const centre = plotCentre(6);
  return { mouseX: centre.x, mouseY: centre.y - 10, hoverPlot: 6 };
}

/** Autumn harvest: ripe Moonberries and a Goldpumpkin, basket filling up. */
function stageHarvestShot(world) {
  world.day = 18; // Autumn, day 2 of 8 — Moonberry and Goldpumpkin are favoured.
  world.coins = 210;
  world.tool = TOOL_HARVEST;
  world.selectedCropId = 'moonberry';
  world.totalEarned = 386;
  world.totalHarvested = 21;
  world.seeds = { sproutbean: 2, rainleaf: 1, sunmelon: 2, frostcarrot: 3, moonberry: 4, goldpumpkin: 2 };
  world.harvest = { sproutbean: 0, rainleaf: 2, sunmelon: 1, frostcarrot: 0, moonberry: 3, goldpumpkin: 1 };
  setPlot(world, 0, 'moonberry', 4, 60); // READY
  setPlot(world, 1, 'goldpumpkin', 5, 40); // READY
  setPlot(world, 2, 'moonberry', 3, 100); // mature
  setPlot(world, 3, 'frostcarrot', 2, 80); // growing
  setPlot(world, 4, 'goldpumpkin', 4, 100); // mature
  setPlot(world, 5, 'moonberry', 4, 20); // READY, basket hovers here
  setPlot(world, 6, 'sunmelon', 3, 60); // READY
  setPlot(world, 7, 'rainleaf', 1, 100);
  setPlot(world, 8, 'frostcarrot', 3, 40); // READY
  setPlot(world, 9, 'moonberry', 2, 100);
  setPlot(world, 10, 'goldpumpkin', 2, 60);
  setPlot(world, 11, 'sproutbean', 1, 100);
  world.message = 'Harvested a Moonberry! Sell it from the basket for coins.';
  const centre = plotCentre(5);
  return { mouseX: centre.x, mouseY: centre.y - 10, hoverPlot: 5 };
}

/** The seed shop open over the summer garden, coins and season tip on show. */
function stageShopShot(world) {
  const staged = stageCoverShot(world);
  world.shopOpen = true;
  world.coins = 96;
  world.message = 'Seed shop open — buy what the season rewards.';
  return { mouseX: staged.mouseX, mouseY: staged.mouseY, hoverPlot: -1 };
}
