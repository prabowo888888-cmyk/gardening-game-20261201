// Shared constants for Sunny Plot: canvas size, layout rectangles and tuning numbers.
// Every other module reads these instead of hard-coding its own numbers.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const TOP_BAR_HEIGHT = 64;
export const SIDE_BAR_WIDTH = 216;
export const BOTTOM_BAR_HEIGHT = 60;

export const GARDEN_X = SIDE_BAR_WIDTH + 16;
export const GARDEN_Y = TOP_BAR_HEIGHT + 20;
export const GARDEN_WIDTH = CANVAS_WIDTH - GARDEN_X - 16;
export const GARDEN_HEIGHT = CANVAS_HEIGHT - TOP_BAR_HEIGHT - BOTTOM_BAR_HEIGHT - 40;

export const PLOT_COLUMNS = 4;
export const PLOT_ROWS = 3;
export const PLOT_WIDTH = 232;
export const PLOT_HEIGHT = 168;
export const PLOT_GAP_X = 24;
export const PLOT_GAP_Y = 22;

export const SEASON_LENGTH_DAYS = 8;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_DAYS_TOTAL = SEASON_LENGTH_DAYS * SEASONS.length;

export const STARTING_COINS = 40;
export const GOAL_COINS = 500;
export const GOAL_DAY = 24;
export const MOISTURE_DECAY_PER_DAY = 25;
export const WATER_AMOUNT = 100;
export const SEASON_BONUS_YIELD = 0.5;
