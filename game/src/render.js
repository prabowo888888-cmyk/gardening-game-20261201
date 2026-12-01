// Everything drawn on the canvas: the garden beds, the crops at every growth stage, the
// season calendar, the seed and harvest inventory, the shop, and the watering can in hand.
// The beds stay the hero: the interface is tidy and never crowds them out.
import {
  BOTTOM_BAR_HEIGHT,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  GARDEN_HEIGHT,
  GARDEN_WIDTH,
  GARDEN_X,
  GARDEN_Y,
  PLOT_COLUMNS,
  PLOT_GAP_X,
  PLOT_GAP_Y,
  PLOT_HEIGHT,
  PLOT_ROWS,
  PLOT_WIDTH,
  SEASON_LENGTH_DAYS,
  SEASONS,
  SIDE_BAR_WIDTH,
  TOP_BAR_HEIGHT,
} from './config.js';
import { CROPS, cropById, growthStage, harvestValue, seasonFavouriteCrop } from './crops.js';
import {
  TOOL_HARVEST,
  TOOL_PLANT,
  TOOL_WATER,
  dayInSeason,
  goalLine,
  goalReached,
  harvestBasketValue,
  plotIsReady,
  seasonForDay,
  seasonIndexForDay,
} from './world.js';

const FONT = (size, weight = 700) => `${weight} ${size}px system-ui, "Segoe UI", sans-serif`;
const CREAM = '#fff8e7';
const INK = '#3a2e1f';
const SOFT_INK = '#7a6a52';
const GRASS = '#8ecb6a';
const GRASS_DARK = '#79b657';
const BED_WOOD = '#a4713f';
const SOIL_DRY = '#b98a56';
const SOIL_WET = '#7d5230';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 700, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = FONT(size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** Plot rectangle (index 0..11) in garden coordinates. */
export function plotRect(index) {
  const col = index % PLOT_COLUMNS;
  const row = Math.floor(index / PLOT_COLUMNS);
  return {
    x: GARDEN_X + col * (PLOT_WIDTH + PLOT_GAP_X),
    y: GARDEN_Y + row * (PLOT_HEIGHT + PLOT_GAP_Y),
    w: PLOT_WIDTH,
    h: PLOT_HEIGHT,
  };
}

/** Which plot, if any, a canvas point falls on. */
export function plotAtPoint(x, y) {
  for (let index = 0; index < PLOT_COLUMNS * PLOT_ROWS; index += 1) {
    const r = plotRect(index);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return index;
  }
  return -1;
}

/** Draw the whole frame. `ui` carries the pointer, hover plot, clock and shop hover state. */
export function drawGame(ctx, world, ui) {
  drawSkyAndGrass(ctx);
  drawTopBar(ctx, world);
  drawSideBar(ctx, world, ui);
  drawGardenBeds(ctx, world, ui);
  drawBottomBar(ctx, world, ui);
  if (world.shopOpen) drawShopPanel(ctx, world, ui);
  drawToolCursor(ctx, world, ui);
  if (goalReached(world)) drawGoalBanner(ctx);
}

function drawSkyAndGrass(ctx) {
  ctx.fillStyle = '#eaf7d8';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Garden lawn with soft patches.
  ctx.fillStyle = GRASS;
  roundRect(ctx, GARDEN_X - 8, GARDEN_Y - 8, GARDEN_WIDTH + 16, GARDEN_HEIGHT + 16, 18);
  ctx.fill();
  ctx.fillStyle = GRASS_DARK;
  for (let i = 0; i < 9; i += 1) {
    const px = GARDEN_X + 40 + ((i * 173) % (GARDEN_WIDTH - 80));
    const py = GARDEN_Y + 30 + ((i * 97) % (GARDEN_HEIGHT - 60));
    ctx.beginPath();
    ctx.ellipse(px, py, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // A few drawn flowers and pebbles for charm.
  for (let i = 0; i < 6; i += 1) {
    const fx = GARDEN_X + 24 + ((i * 211) % (GARDEN_WIDTH - 48));
    const fy = GARDEN_Y + GARDEN_HEIGHT - 14 - ((i % 2) * 8);
    drawTinyFlower(ctx, fx, fy);
  }
}

function drawTinyFlower(ctx, x, y) {
  ctx.fillStyle = '#ffffff';
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath();
  ctx.arc(x, y, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, CANVAS_WIDTH, TOP_BAR_HEIGHT);
  ctx.fillStyle = '#e8d9b8';
  ctx.fillRect(0, TOP_BAR_HEIGHT - 3, CANVAS_WIDTH, 3);
  // Sun logo + title.
  drawSun(ctx, 34, 32, 15);
  text(ctx, 'SUNNY PLOT', 58, 26, 24, INK, 800);
  text(ctx, 'a pocket garden', 58, 48, 12, SOFT_INK, 600);
  drawSeasonCalendar(ctx, world);
  // Day + coins on the right.
  const dayLabel = `Day ${world.day}`;
  ctx.fillStyle = '#fff';
  roundRect(ctx, CANVAS_WIDTH - 300, 12, 96, 40, 10);
  ctx.fill();
  ctx.strokeStyle = '#e0cfa8';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, dayLabel, CANVAS_WIDTH - 252, 33, 19, INK, 800, 'center');
  ctx.fillStyle = '#ffe9a8';
  roundRect(ctx, CANVAS_WIDTH - 192, 12, 180, 40, 10);
  ctx.fill();
  ctx.strokeStyle = '#e0b93f';
  ctx.stroke();
  drawCoin(ctx, CANVAS_WIDTH - 168, 32, 11);
  text(ctx, `${world.coins} coins`, CANVAS_WIDTH - 148, 33, 19, INK, 800);
}

function drawSun(ctx, x, y, r) {
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffcf3f';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
    ctx.lineTo(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9));
    ctx.stroke();
  }
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d99a00';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#d99a00';
  ctx.font = FONT(r + 2, 800);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
}

/** The season calendar: four season boxes, each with 8 day dots; the current season is lit. */
function drawSeasonCalendar(ctx, world) {
  const seasonNames = SEASONS;
  const current = seasonIndexForDay(world.day);
  const dayIn = dayInSeason(world.day);
  const boxW = 118;
  const boxH = 48;
  const startX = 330;
  const y = 8;
  const seasonColors = ['#7ed957', '#ffd93b', '#ff9f1c', '#8ecae6'];
  text(ctx, 'SEASON', startX - 8, 20, 11, SOFT_INK, 800);
  for (let s = 0; s < 4; s += 1) {
    const x = startX + 52 + s * (boxW + 6);
    const active = s === current;
    ctx.fillStyle = active ? seasonColors[s] : '#f1e8d2';
    roundRect(ctx, x, y, boxW, boxH, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    text(ctx, seasonNames[s], x + boxW / 2, y + 14, 13, INK, 800, 'center');
    for (let d = 0; d < SEASON_LENGTH_DAYS; d += 1) {
      const dx = x + 14 + d * 12;
      const dy = y + 34;
      ctx.fillStyle = active && d < dayIn ? INK : '#ffffff';
      ctx.beginPath();
      ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (active && d === dayIn - 1) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }
  const fav = seasonFavouriteCrop(seasonForDay(world.day));
  text(ctx, `${seasonForDay(world.day)} favours ${fav.name} (+50% coins)`, startX + 52, y + boxH + 12, 11, SOFT_INK, 600);
}

function drawSideBar(ctx, world, ui) {
  const x = 0;
  const y = TOP_BAR_HEIGHT;
  ctx.fillStyle = '#f7ecd4';
  ctx.fillRect(x, y, SIDE_BAR_WIDTH, CANVAS_HEIGHT - y - BOTTOM_BAR_HEIGHT);
  ctx.fillStyle = '#e8d9b8';
  ctx.fillRect(SIDE_BAR_WIDTH - 3, y, 3, CANVAS_HEIGHT - y - BOTTOM_BAR_HEIGHT);

  // Tools.
  text(ctx, 'TOOLS  (1/2/3)', 16, y + 20, 12, SOFT_INK, 800);
  const tools = [
    { id: TOOL_PLANT, label: 'Plant', key: '1' },
    { id: TOOL_WATER, label: 'Water', key: '2' },
    { id: TOOL_HARVEST, label: 'Harvest', key: '3' },
  ];
  tools.forEach((tool, i) => {
    const bx = 12;
    const by = y + 34 + i * 44;
    const active = world.tool === tool.id;
    ctx.fillStyle = active ? '#3f9e4d' : '#ffffff';
    roundRect(ctx, bx, by, SIDE_BAR_WIDTH - 24, 36, 9);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    text(ctx, `${tool.label}`, bx + 14, by + 19, 15, active ? '#fff' : INK, 800);
    text(ctx, `[${tool.key}]`, bx + SIDE_BAR_WIDTH - 40, by + 19, 12, active ? '#d8f3dc' : SOFT_INK, 700);
  });

  // Seed inventory.
  let sy = y + 178;
  text(ctx, 'SEED INVENTORY', 16, sy, 12, SOFT_INK, 800);
  sy += 14;
  for (const crop of CROPS) {
    const count = world.seeds[crop.id] ?? 0;
    const selected = world.selectedCropId === crop.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#fffdf6';
    roundRect(ctx, 12, sy, SIDE_BAR_WIDTH - 24, 30, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#d99a00';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.arc(28, sy + 15, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, crop.name, 44, sy + 15, 13, INK, 700);
    text(ctx, `x${count}`, SIDE_BAR_WIDTH - 52, sy + 15, 13, count === 0 ? '#c0392b' : INK, 800, 'right');
    text(ctx, `${crop.seedPrice}c`, SIDE_BAR_WIDTH - 14, sy + 15, 11, SOFT_INK, 700, 'right');
    sy += 34;
  }

  // Harvest inventory.
  sy += 8;
  text(ctx, 'HARVEST BASKET', 16, sy, 12, SOFT_INK, 800);
  sy += 14;
  let anyHarvest = false;
  for (const crop of CROPS) {
    const count = world.harvest[crop.id] ?? 0;
    if (count === 0) continue;
    anyHarvest = true;
    ctx.fillStyle = '#fffdf6';
    roundRect(ctx, 12, sy, SIDE_BAR_WIDTH - 24, 28, 8);
    ctx.fill();
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.arc(28, sy + 14, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, 44, sy + 14, 13, INK, 700);
    text(ctx, `x${count}`, SIDE_BAR_WIDTH - 52, sy + 14, 13, INK, 800, 'right');
    text(ctx, `${harvestValue(crop, seasonForDay(world.day))}c`, SIDE_BAR_WIDTH - 14, sy + 14, 11, SOFT_INK, 700, 'right');
    sy += 32;
  }
  if (!anyHarvest) {
    text(ctx, 'Empty — harvest a ripe', 16, sy + 10, 12, SOFT_INK, 600);
    text(ctx, 'crop to fill the basket.', 16, sy + 26, 12, SOFT_INK, 600);
    sy += 30;
  }
  const value = harvestBasketValue(world);
  ctx.fillStyle = value > 0 ? '#3f9e4d' : '#cfc4a8';
  roundRect(ctx, 12, sy + 6, SIDE_BAR_WIDTH - 24, 34, 9);
  ctx.fill();
  text(ctx, value > 0 ? `Sell all  +${value}c` : 'Sell all', SIDE_BAR_WIDTH / 2, sy + 24, 14, '#fff', 800, 'center');
  ui.sellButton = { x: 12, y: sy + 6, w: SIDE_BAR_WIDTH - 24, h: 34 };
}

function drawGardenBeds(ctx, world, ui) {
  // One wooden bed frame per row of plots.
  for (let row = 0; row < PLOT_ROWS; row += 1) {
    const first = plotRect(row * PLOT_COLUMNS);
    ctx.fillStyle = BED_WOOD;
    roundRect(ctx, first.x - 10, first.y - 10, PLOT_COLUMNS * PLOT_WIDTH + (PLOT_COLUMNS - 1) * PLOT_GAP_X + 20, PLOT_HEIGHT + 20, 14);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, first.x - 10, first.y - 10, PLOT_COLUMNS * PLOT_WIDTH + (PLOT_COLUMNS - 1) * PLOT_GAP_X + 20, 8, 4);
    ctx.fill();
  }
  for (let index = 0; index < world.plots.length; index += 1) {
    drawPlot(ctx, world, index, ui);
  }
}

function drawPlot(ctx, world, index, ui) {
  const r = plotRect(index);
  const plot = world.plots[index];
  const hovered = ui.hoverPlot === index;
  const ready = plotIsReady(world, index);
  const wet = plot.moisture > 0;
  ctx.fillStyle = wet ? SOIL_WET : SOIL_DRY;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  // Soil furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 3;
  for (let f = 1; f <= 3; f += 1) {
    const fy = r.y + (f * r.h) / 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 14, fy);
    ctx.lineTo(r.x + r.w - 14, fy);
    ctx.stroke();
  }
  if (hovered) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  if (ready) {
    ctx.strokeStyle = '#ffcf3f';
    ctx.lineWidth = 4;
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
    ctx.stroke();
  }
  if (plot.cropId) {
    const crop = cropById(plot.cropId);
    drawCropPlant(ctx, crop, growthStage(crop, plot.daysGrown), r.x + r.w / 2, r.y + r.h / 2 + 8, ui.time);
    if (ready) {
      text(ctx, 'READY!', r.x + r.w / 2, r.y + 22, 15, '#ffcf3f', 800, 'center');
      drawSparkle(ctx, r.x + r.w - 22, r.y + 24, ui.time);
    } else {
      const daysLeft = crop.daysToGrow - plot.daysGrown;
      text(ctx, `${crop.name} · ${daysLeft}d left`, r.x + r.w / 2, r.y + 20, 12, '#fff', 700, 'center');
      if (wet) drawDroplet(ctx, r.x + 20, r.y + 22);
    }
  } else {
    text(ctx, wet ? 'watered soil' : 'empty plot', r.x + r.w / 2, r.y + r.h / 2 - 6, 13, 'rgba(255,255,255,0.75)', 700, 'center');
    text(ctx, wet ? 'plant a seed!' : 'click to plant', r.x + r.w / 2, r.y + r.h / 2 + 14, 12, 'rgba(255,255,255,0.6)', 600, 'center');
    if (wet) drawDroplet(ctx, r.x + 20, r.y + 22);
  }
}

function drawDroplet(ctx, x, y) {
  ctx.fillStyle = '#4cc9f0';
  ctx.beginPath();
  ctx.moveTo(x, y - 7);
  ctx.quadraticCurveTo(x + 6, y + 2, x, y + 7);
  ctx.quadraticCurveTo(x - 6, y + 2, x, y - 7);
  ctx.fill();
}

function drawSparkle(ctx, x, y, time) {
  const pulse = 0.7 + 0.3 * Math.sin(time / 200);
  ctx.fillStyle = `rgba(255, 207, 63, ${pulse})`;
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.quadraticCurveTo(x + 2, y - 2, x + 10, y);
  ctx.quadraticCurveTo(x + 2, y + 2, x, y + 10);
  ctx.quadraticCurveTo(x - 2, y + 2, x - 10, y);
  ctx.quadraticCurveTo(x - 2, y - 2, x, y - 10);
  ctx.fill();
}

/** A crop plant at growth stage 0..3, drawn from its own colours so every stage reads. */
function drawCropPlant(ctx, crop, stage, cx, cy, time) {
  const sway = Math.sin(time / 600 + cx) * 2;
  if (stage === 0) {
    // Sprout: two small leaves poking out of the soil.
    ctx.strokeStyle = crop.leafColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 18);
    ctx.quadraticCurveTo(cx - 6, cy + 2, cx - 12, cy - 8);
    ctx.moveTo(cx, cy + 18);
    ctx.quadraticCurveTo(cx + 6, cy + 2, cx + 12, cy - 8);
    ctx.stroke();
    ctx.fillStyle = crop.sproutColor;
    ctx.beginPath();
    ctx.ellipse(cx - 13, cy - 10, 8, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 13, cy - 10, 8, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const scale = stage === 1 ? 0.6 : stage === 2 ? 0.85 : 1.1;
  // Stem.
  ctx.strokeStyle = crop.leafColor;
  ctx.lineWidth = 6 * scale;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 20);
  ctx.quadraticCurveTo(cx + sway, cy - 10, cx + sway * 2, cy - 34 * scale);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.leafColor;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 20 * scale + sway, cy - 8 * scale, 18 * scale, 9 * scale, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(cx + sway, cy - 30 * scale, 14 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fruit: shape and colour are the crop's own signature.
  const fruitY = cy - 26 * scale;
  ctx.fillStyle = crop.fruitColor;
  if (crop.id === 'sunmelon' || crop.id === 'goldpumpkin') {
    const fr = stage === 3 ? 26 : stage === 2 ? 16 : 9;
    ctx.beginPath();
    ctx.arc(cx + sway, fruitY, fr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    for (let rib = -1; rib <= 1; rib += 1) {
      ctx.beginPath();
      ctx.arc(cx + sway, fruitY, fr, -1.1 + rib * 0.5, 1.1 + rib * 0.5);
      ctx.stroke();
    }
  } else if (crop.id === 'moonberry') {
    const berries = stage === 3 ? 5 : stage === 2 ? 3 : 1;
    for (let b = 0; b < berries; b += 1) {
      const bx = cx + sway + (b - (berries - 1) / 2) * 14;
      const by = fruitY + (b % 2) * 10 - 4;
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'frostcarrot') {
    ctx.beginPath();
    ctx.moveTo(cx + sway - 9, fruitY - 4);
    ctx.lineTo(cx + sway + 9, fruitY - 4);
    ctx.lineTo(cx + sway, fruitY + 22);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'rainleaf') {
    for (let leaf = 0; leaf < 3; leaf += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + sway + (leaf - 1) * 13, fruitY + 2, 11, 16, (leaf - 1) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Sproutbean pods.
    const pods = stage === 3 ? 3 : stage === 2 ? 2 : 1;
    for (let p = 0; p < pods; p += 1) {
      const px = cx + sway + (p - (pods - 1) / 2) * 16;
      ctx.save();
      ctx.translate(px, fruitY);
      ctx.rotate((p - 1) * 0.4);
      roundRect(ctx, -5, -12, 10, 24, 5);
      ctx.fill();
      ctx.restore();
    }
  }
  if (stage === 3) drawSparkle(ctx, cx + 34, cy - 34, time);
}

function drawBottomBar(ctx, world, ui) {
  const y = CANVAS_HEIGHT - BOTTOM_BAR_HEIGHT;
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, y, CANVAS_WIDTH, BOTTOM_BAR_HEIGHT);
  ctx.fillStyle = '#e8d9b8';
  ctx.fillRect(0, y, CANVAS_WIDTH, 3);
  // In-hand chip: the tool the player is holding, with its little drawing.
  const toolName = world.tool === TOOL_WATER ? 'Watering Can' : world.tool === TOOL_PLANT ? 'Seed Packet' : 'Harvest Basket';
  ctx.fillStyle = '#fff';
  roundRect(ctx, 12, y + 10, 250, 40, 10);
  ctx.fill();
  ctx.strokeStyle = '#e0cfa8';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (world.tool === TOOL_WATER) drawMiniWateringCan(ctx, 34, y + 30);
  else if (world.tool === TOOL_PLANT) drawMiniSeedPacket(ctx, 34, y + 30, cropById(world.selectedCropId));
  else drawMiniBasket(ctx, 34, y + 30);
  text(ctx, `In hand: ${toolName}`, 58, y + 31, 14, INK, 800);
  // Message line above the goal line, so the two never overlap.
  text(ctx, world.message, 280, y + 19, 14, SOFT_INK, 600);
  // Goal line on its own row, right-aligned before the buttons.
  text(ctx, goalLine(world), CANVAS_WIDTH - 430, y + 44, 12, SOFT_INK, 700, 'right');
  // Shop + End Day buttons.
  ui.shopButton = { x: CANVAS_WIDTH - 420, y: y + 10, w: 120, h: 40 };
  ctx.fillStyle = '#5a189a';
  roundRect(ctx, ui.shopButton.x, ui.shopButton.y, ui.shopButton.w, ui.shopButton.h, 10);
  ctx.fill();
  text(ctx, 'Shop  [B]', ui.shopButton.x + 60, y + 31, 15, '#fff', 800, 'center');
  ui.endDayButton = { x: CANVAS_WIDTH - 288, y: y + 10, w: 140, h: 40 };
  ctx.fillStyle = '#3f9e4d';
  roundRect(ctx, ui.endDayButton.x, ui.endDayButton.y, ui.endDayButton.w, ui.endDayButton.h, 10);
  ctx.fill();
  text(ctx, 'End Day  [Space]', ui.endDayButton.x + 70, y + 31, 15, '#fff', 800, 'center');
  ui.muteButton = { x: CANVAS_WIDTH - 136, y: y + 10, w: 124, h: 40 };
  ctx.fillStyle = '#fff';
  roundRect(ctx, ui.muteButton.x, ui.muteButton.y, ui.muteButton.w, ui.muteButton.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#e0cfa8';
  ctx.stroke();
  text(ctx, ui.muted ? 'Sound: off' : 'Sound: on', ui.muteButton.x + 62, y + 31, 13, INK, 800, 'center');
}

function drawMiniWateringCan(ctx, x, y) {
  ctx.fillStyle = '#4cc9f0';
  roundRect(ctx, x - 12, y - 9, 22, 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#2a9dcc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 4);
  ctx.lineTo(x + 20, y - 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - 12, y - 2, 7, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
}

function drawMiniSeedPacket(ctx, x, y, crop) {
  ctx.fillStyle = '#fff';
  roundRect(ctx, x - 10, y - 11, 20, 22, 3);
  ctx.fill();
  ctx.strokeStyle = crop.fruitColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = crop.fruitColor;
  ctx.beginPath();
  ctx.arc(x, y + 2, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawMiniBasket(ctx, x, y) {
  ctx.fillStyle = '#a4713f';
  roundRect(ctx, x - 13, y - 6, 26, 14, 4);
  ctx.fill();
  ctx.strokeStyle = '#7d5230';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 6, 8, Math.PI, 0);
  ctx.stroke();
}

/** The seed shop: a panel over the garden listing every crop with its price. */
function drawShopPanel(ctx, world, ui) {
  ctx.fillStyle = 'rgba(40, 30, 15, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const w = 620;
  const h = 520;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = (CANVAS_HEIGHT - h) / 2;
  ctx.fillStyle = CREAM;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'SEED SHOP', x + w / 2, y + 34, 24, INK, 800, 'center');
  text(ctx, `Your coins: ${world.coins}c   ·   ${seasonForDay(world.day)} favours ${seasonFavouriteCrop(seasonForDay(world.day)).name} (+50% coins)`, x + w / 2, y + 62, 13, SOFT_INK, 700, 'center');
  ui.shopBuyButtons = [];
  let rowY = y + 92;
  for (const crop of CROPS) {
    const owned = world.seeds[crop.id] ?? 0;
    ctx.fillStyle = '#fffdf6';
    roundRect(ctx, x + 24, rowY, w - 48, 52, 10);
    ctx.fill();
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.arc(x + 52, rowY + 26, 13, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 76, rowY + 18, 16, INK, 800);
    text(ctx, `${crop.blurb}  ·  sells for ${crop.sellPrice}c`, x + 76, rowY + 38, 12, SOFT_INK, 600);
    text(ctx, `owned x${owned}`, x + w - 160, rowY + 26, 13, INK, 700, 'right');
    const buy = { x: x + w - 140, y: rowY + 9, w: 116, h: 34, cropId: crop.id };
    ui.shopBuyButtons.push(buy);
    ctx.fillStyle = world.coins >= crop.seedPrice ? '#3f9e4d' : '#cfc4a8';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 8);
    ctx.fill();
    text(ctx, `Buy ${crop.seedPrice}c`, buy.x + buy.w / 2, rowY + 27, 14, '#fff', 800, 'center');
    rowY += 56;
  }
  ui.shopCloseButton = { x: x + w / 2 - 70, y: y + h - 52, w: 140, h: 38 };
  ctx.fillStyle = INK;
  roundRect(ctx, ui.shopCloseButton.x, ui.shopCloseButton.y, ui.shopCloseButton.w, ui.shopCloseButton.h, 10);
  ctx.fill();
  text(ctx, 'Close  [B]', x + w / 2, y + h - 32, 15, '#fff', 800, 'center');
}

/** The watering can (or seed packet / basket) drawn at the pointer, in the player's hand. */
function drawToolCursor(ctx, world, ui) {
  if (ui.mouseX === null || ui.mouseX === undefined) return;
  if (world.shopOpen) return;
  const x = ui.mouseX;
  const y = ui.mouseY;
  if (world.tool === TOOL_WATER) {
    // Droplets falling from the spout onto the plot below.
    const dropPhase = (ui.time / 120) % 1;
    for (let d = 0; d < 3; d += 1) {
      const dy = ((dropPhase + d / 3) % 1) * 52;
      ctx.fillStyle = `rgba(76, 201, 240, ${1 - dy / 62})`;
      ctx.beginPath();
      ctx.arc(x + 34, y + 10 + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.12);
    ctx.scale(1.45, 1.45);
    ctx.fillStyle = '#4cc9f0';
    roundRect(ctx, -16, -12, 34, 24, 7);
    ctx.fill();
    ctx.strokeStyle = '#1d7ea6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, -4);
    ctx.lineTo(30, -16);
    ctx.lineTo(38, -14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-16, -2, 10, Math.PI * 0.55, Math.PI * 1.55);
    ctx.stroke();
    ctx.fillStyle = '#2a9dcc';
    ctx.fillRect(-14, 12, 30, 3);
    ctx.restore();
  } else if (world.tool === TOOL_PLANT) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.1);
    ctx.fillStyle = '#fff';
    roundRect(ctx, -12, -14, 26, 30, 4);
    ctx.fill();
    ctx.strokeStyle = cropById(world.selectedCropId).fruitColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = cropById(world.selectedCropId).fruitColor;
    ctx.beginPath();
    ctx.arc(1, 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (world.tool === TOOL_HARVEST) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#a4713f';
    roundRect(ctx, -16, -8, 32, 18, 5);
    ctx.fill();
    ctx.strokeStyle = '#7d5230';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -8, 11, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }
}

function drawGoalBanner(ctx) {
  ctx.fillStyle = 'rgba(63, 158, 77, 0.94)';
  roundRect(ctx, CANVAS_WIDTH / 2 - 260, CANVAS_HEIGHT / 2 - 24, 520, 48, 12);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'Goal reached! You earned 500 coins — master gardener!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 1, 16, '#fff', 800, 'center');
}
