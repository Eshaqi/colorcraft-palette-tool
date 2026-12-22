import { Color } from '../types/color';
import { hslToColor, toHsl } from './color';

export type HarmonyId =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'split-complementary'
  | 'tetradic'
  | 'monochromatic';

export interface HarmonyInfo {
  id: HarmonyId;
  label: string;
  description: string;
}

export const HARMONIES: HarmonyInfo[] = [
  {
    id: 'complementary',
    label: 'Complementary',
    description:
      'Two colors opposite each other on the color wheel. Strong contrast.',
  },
  {
    id: 'analogous',
    label: 'Analogous',
    description:
      'Your color and its two neighbors on the wheel. Calm and cohesive.',
  },
  {
    id: 'triadic',
    label: 'Triadic',
    description:
      'Three colors evenly spaced around the wheel. Vibrant but balanced.',
  },
  {
    id: 'split-complementary',
    label: 'Split complementary',
    description:
      'Your color plus the two neighbors of its opposite. Contrast with less tension.',
  },
  {
    id: 'tetradic',
    label: 'Tetradic',
    description:
      'Four colors in two opposite pairs. Rich, but harder to balance.',
  },
  {
    id: 'monochromatic',
    label: 'Monochromatic',
    description: 'One hue in five levels of lightness. Safe and elegant.',
  },
];

/**
 * How far each color is turned around the color wheel, in degrees.
 * 0 means the base color itself.
 */

const HUE_OFFSETS: Record<Exclude<HarmonyId, 'monochromatic'>, number[]> = {
  complementary: [0, 180],
  analogous: [-30, 0, 30],
  triadic: [0, 120, 240],
  'split-complementary': [0, 150, 210],
  tetradic: [0, 60, 180, 240],
};

/** The hue-based schemes as plain lists, for code that wants a random one. */
export const HUE_SCHEMES: number[][] = Object.values(HUE_OFFSETS);

/** Lightness levels (in percent) for the monochromatic harmony, light to dark. */
const LIGHTNESS_LADDER = [85, 68, 50, 32, 15];

function uniqueByHex(colors: Color[]): Color[] {
  const seen = new Set<string>();
  const result: Color[] = [];
  for (const color of colors) {
    if (seen.has(color.hex)) continue;
    seen.add(color.hex);
    result.push(color);
  }

  return result;
}

/**
 * Builds a palette around `base`. The base color is always included exactly
 * as given (never re-calculated), so rounding can't change it.
 */

export function generateHarmony(base: Color, harmony: HarmonyId): Color[] {
  const { h, s, l } = toHsl(base);

  if (harmony === 'monochromatic') {
    // Swap the ladder step closest to the base for the base itself.
    // The result stays ordered and still contains the exact color.
    let closest = 0;
    LIGHTNESS_LADDER.forEach((level, i) => {
      if (Math.abs(level - l) < Math.abs(LIGHTNESS_LADDER[closest] - l)) {
        closest = i;
      }
    });
    return uniqueByHex(
      LIGHTNESS_LADDER.map((level, i) =>
        i === closest ? base : hslToColor(h, s, level)
      )
    );
  }

  // Grays have no hue, so turning the wheel changes nothing.
  if (s === 0) return [base];

  return uniqueByHex(
    HUE_OFFSETS[harmony].map((offset) =>
      offset === 0 ? base : hslToColor(h + offset, s, l)
    )
  );
}
