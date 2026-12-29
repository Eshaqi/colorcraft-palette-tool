import type { Color } from '../types/color';
import { hexToColor } from './color';
import { rgbToOklch } from './colorFormats';
import { CSS_COLOR_LIST, cssColorName, cssDisplayName } from './cssColors';

type Lab = [l: number, a: number, b: number];

/**
 * OKLab is OKLCH with the hue angle turned into two plain axes. Distances in
 * it match what people see: colors that look close are close by the numbers.
 */
function toLab({ r, g, b }: Color): Lab {
  const { l, c, h } = rgbToOklch(r, g, b);
  const angle = (h * Math.PI) / 180;
  return [l, c * Math.cos(angle), c * Math.sin(angle)];
}

// Built once when the page loads.
const PALETTE = CSS_COLOR_LIST.map(({ name, hex }) => ({
  name,
  lab: toLab(hexToColor(hex)!),
}));

export interface ColorNameInfo {
  /** Easy to read, like "Rebecca purple" */
  name: string;
  /** True when the color is exactly this CSS color, false when it is only the closest */
  exact: boolean;
}

/** The CSS color that looks most like this one. */
export function getColorName(color: Color): ColorNameInfo {
  const exactName = cssColorName(color);
  if (exactName) return { name: cssDisplayName(exactName), exact: true };

  const target = toLab(color);
  let best = PALETTE[0];
  let bestDistance = Infinity;
  for (const entry of PALETTE) {
    const dl = target[0] - entry.lab[0];
    const da = target[1] - entry.lab[1];
    const db = target[2] - entry.lab[2];
    const distance = dl * dl + da * da + db * db;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = entry;
    }
  }
  return { name: cssDisplayName(best.name), exact: false };
}
