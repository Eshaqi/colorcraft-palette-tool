import type { Color } from '../types/color';

// Same keys as the original app, so existing users keep their data.
export const HISTORY_KEY = 'color-search-history';
export const FAVORITES_KEY = 'color-favorites';
export const THEME_KEY = 'theme';

export const MAX_HISTORY = 10;
/** How long a color must stay selected before it is added to Recent. */
export const HISTORY_SETTLE_MS = 1000;

export const DEFAULT_COLOR: Color = { hex: '#5b3df5', r: 91, g: 61, b: 245 };

export const PALETTES_KEY = 'color-palettes';
