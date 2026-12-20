import type { Color } from '../types/color';
import { hexToColor } from './color';

// A small, friendly list. Good enough for a label; not a full color dictionary.
const NAMES: [string, string][] = [
  ['Black', '#000000'],
  ['Charcoal', '#2b2f3a'],
  ['Slate', '#64748b'],
  ['Silver', '#c0c4cc'],
  ['White', '#ffffff'],
  ['Red', '#e5484d'],
  ['Crimson', '#b4233c'],
  ['Maroon', '#7a1f2b'],
  ['Pink', '#f472b6'],
  ['Rose', '#fb7185'],
  ['Orange', '#f76b15'],
  ['Amber', '#f2b51d'],
  ['Yellow', '#facc15'],
  ['Gold', '#c9a227'],
  ['Brown', '#8b5a2b'],
  ['Lime', '#a3e635'],
  ['Green', '#30a46c'],
  ['Forest green', '#166534'],
  ['Mint', '#7ee2b8'],
  ['Olive', '#6b7a2a'],
  ['Teal', '#14b8a6'],
  ['Cyan', '#22d3ee'],
  ['Sky blue', '#0ea5e9'],
  ['Blue', '#2563eb'],
  ['Navy', '#1e3a8a'],
  ['Indigo', '#4f46e5'],
  ['Violet blue', '#5b3df5'],
  ['Violet', '#8b5cf6'],
  ['Purple', '#8e4ec6'],
  ['Magenta', '#d946ef'],
  ['Lavender', '#c7d2fe'],
  ['Beige', '#e8dcc4'],
];

const PALETTE = NAMES.map(([name, hex]) => ({ name, color: hexToColor(hex)! }));

/** Nearest named color by distance in RGB space (weighted for human vision). */
export function nearestColorName(c: Color): string {
  let best = PALETTE[0];
  let bestDist = Infinity;
  for (const entry of PALETTE) {
    const dr = c.r - entry.color.r;
    const dg = c.g - entry.color.g;
    const db = c.b - entry.color.b;
    const dist = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = entry;
    }
  }
  return best.name;
}
