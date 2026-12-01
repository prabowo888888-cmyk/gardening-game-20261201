// Sunny Plot entry point: boots the canvas, runs the frame loop, and stages the
// deterministic screenshot scenes behind ?shot=cover|water|harvest|shop.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { createWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const world = createWorld();
const audio = createAudio();
const ui = {
  mouseX: null,
  mouseY: null,
  hoverPlot: -1,
  time: 0,
  muted: false,
  sellButton: null,
  shopButton: null,
  endDayButton: null,
  muteButton: null,
  shopBuyButtons: [],
  shopCloseButton: null,
};

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = shotName !== null;
if (shotMode) {
  // A staged scene freezes the clock so the same URL always renders the same frame.
  const staged = stageShot(shotName, world, ui);
  ui.mouseX = staged.mouseX;
  ui.mouseY = staged.mouseY;
  ui.time = 1200;
  ui.hoverPlot = staged.hoverPlot;
}

attachInput(canvas, world, ui, audio);

// A small handle for automated play-tests (and nothing else): the game itself never reads it.
window.__sunnyPlot = { world, ui };

/** Keep the 1280x720 canvas fitted to the window without stretching it. */
function fitCanvasToWindow() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - CANVAS_WIDTH * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - CANVAS_HEIGHT * scale) / 2)}px`;
}
window.addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();

/** One frame: advance the clock (unless a shot froze it) and draw the garden. */
function frame(now) {
  if (!shotMode) ui.time = now;
  drawGame(ctx, world, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
