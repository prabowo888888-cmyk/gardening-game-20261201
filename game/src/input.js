// Mouse and keyboard input for Sunny Plot: clicking plots, the shop, the buttons and the
// sidebar, plus the keyboard shortcuts. It only changes the world through world.js actions.
import { CANVAS_HEIGHT, CANVAS_WIDTH, SIDE_BAR_WIDTH, TOP_BAR_HEIGHT } from './config.js';
import { CROPS, cropById } from './crops.js';
import { plotRect } from './render.js';
import {
  TOOL_HARVEST,
  TOOL_PLANT,
  TOOL_WATER,
  buySeed,
  endDay,
  harvestPlot,
  plantSeed,
  sellHarvest,
  waterPlot,
} from './world.js';

function inside(rect, x, y) {
  return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/**
 * Wire the canvas and keyboard to the world. `ui` is the shared frame state (pointer, hover,
 * button rectangles the renderer writes each frame); `audio` plays the little WebAudio blips.
 */
export function attachInput(canvas, world, ui, audio) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  function actOnPlot(index) {
    if (index < 0) return;
    if (world.tool === TOOL_PLANT) plantSeed(world, index);
    else if (world.tool === TOOL_WATER) waterPlot(world, index);
    else harvestPlot(world, index);
    audio.blip(world.tool);
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    ui.mouseX = p.x;
    ui.mouseY = p.y;
    ui.hoverPlot = -1;
    for (let index = 0; index < world.plots.length; index += 1) {
      const r = plotRect(index);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) ui.hoverPlot = index;
    }
  });

  canvas.addEventListener('mouseleave', () => {
    ui.mouseX = null;
    ui.mouseY = null;
    ui.hoverPlot = -1;
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    ui.mouseX = p.x;
    ui.mouseY = p.y;
    if (world.shopOpen) {
      for (const buy of ui.shopBuyButtons ?? []) {
        if (inside(buy, p.x, p.y)) {
          buySeed(world, buy.cropId);
          audio.blip('buy');
          return;
        }
      }
      if (inside(ui.shopCloseButton, p.x, p.y)) {
        world.shopOpen = false;
        audio.blip('click');
      }
      return;
    }
    if (inside(ui.endDayButton, p.x, p.y)) {
      endDay(world);
      audio.blip('day');
      return;
    }
    if (inside(ui.shopButton, p.x, p.y)) {
      world.shopOpen = true;
      audio.blip('click');
      return;
    }
    if (inside(ui.muteButton, p.x, p.y)) {
      ui.muted = !ui.muted;
      audio.setMuted(ui.muted);
      return;
    }
    if (inside(ui.sellButton, p.x, p.y)) {
      const earned = sellHarvest(world);
      if (earned > 0) audio.blip('sell');
      else world.message = 'The basket is empty — harvest a ripe crop first.';
      return;
    }
    // Tool buttons in the sidebar.
    const toolTop = TOP_BAR_HEIGHT + 34;
    const toolNames = [TOOL_PLANT, TOOL_WATER, TOOL_HARVEST];
    for (let i = 0; i < 3; i += 1) {
      if (inside({ x: 12, y: toolTop + i * 44, w: SIDE_BAR_WIDTH - 24, h: 36 }, p.x, p.y)) {
        world.tool = toolNames[i];
        world.message = `Tool: ${toolNames[i]}.`;
        audio.blip('click');
        return;
      }
    }
    // Seed rows in the sidebar pick the crop to plant.
    let seedY = TOP_BAR_HEIGHT + 178 + 14;
    for (const crop of CROPS) {
      if (inside({ x: 12, y: seedY, w: SIDE_BAR_WIDTH - 24, h: 30 }, p.x, p.y)) {
        world.selectedCropId = crop.id;
        world.tool = TOOL_PLANT;
        world.message = `Selected ${crop.name} seeds — click a plot to plant.`;
        audio.blip('click');
        return;
      }
      seedY += 34;
    }
    // Otherwise a click on a plot acts with the current tool.
    for (let index = 0; index < world.plots.length; index += 1) {
      const r = plotRect(index);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        actOnPlot(index);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === '1') {
      world.tool = TOOL_PLANT;
      world.message = 'Tool: plant.';
    } else if (key === '2') {
      world.tool = TOOL_WATER;
      world.message = 'Tool: water.';
    } else if (key === '3') {
      world.tool = TOOL_HARVEST;
      world.message = 'Tool: harvest.';
    } else if (key === 'b') {
      world.shopOpen = !world.shopOpen;
      audio.blip('click');
    } else if (key === ' ') {
      event.preventDefault();
      if (!world.shopOpen) {
        endDay(world);
        audio.blip('day');
      }
    } else if (key === 'm') {
      ui.muted = !ui.muted;
      audio.setMuted(ui.muted);
    } else if (key >= '4' && key <= '9') {
      const crop = CROPS[Number(key) - 4];
      if (crop) {
        world.selectedCropId = crop.id;
        world.tool = TOOL_PLANT;
        world.message = `Selected ${crop.name} seeds — click a plot to plant.`;
      }
    }
  });
}
