import type { Color } from '../types/color';
import { clamp, hslToColor, toHsl } from './color';
import { HUE_SCHEMES } from './harmony';
import { MAX_PALETTE_COLORS } from './palette';

/** One slot in the editor: a color that can be locked in place. */
export interface Swatch {
  color: Color;
  locked: boolean;
}

export const MIN_EDITOR_COLORS = 2;
export const MAX_EDITOR_COLORS = MAX_PALETTE_COLORS;

export type AddStatus = 'ok' | 'duplicate' | 'full';

export const toSwatches = (colors: Color[]): Swatch[] =>
  colors.slice(0, MAX_EDITOR_COLORS).map((color) => ({ color, locked: false }));

export const toColors = (swatches: Swatch[]): Color[] =>
  swatches.map((s) => s.color);

export function canAddColor(swatches: Swatch[], color: Color): AddStatus {
  if (swatches.length >= MAX_EDITOR_COLORS) return 'full';
  if (swatches.some((s) => s.color.hex === color.hex)) return 'duplicate';
  return 'ok';
}

// Every function below returns the SAME array when nothing changed, so the
// undo history can tell that nothing happened.

export function addColor(swatches: Swatch[], color: Color): Swatch[] {
  if (canAddColor(swatches, color) !== 'ok') return swatches;
  return [...swatches, { color, locked: false }];
}

export function removeColor(swatches: Swatch[], hex: string): Swatch[] {
  if (swatches.length <= MIN_EDITOR_COLORS) return swatches;
  if (!swatches.some((s) => s.color.hex === hex)) return swatches;
  return swatches.filter((s) => s.color.hex !== hex);
}

export function toggleLock(swatches: Swatch[], hex: string): Swatch[] {
  return swatches.map((s) =>
    s.color.hex === hex ? { ...s, locked: !s.locked } : s
  );
}

export function moveColor(
  swatches: Swatch[],
  hex: string,
  direction: -1 | 1
): Swatch[] {
  const from = swatches.findIndex((s) => s.color.hex === hex);
  const to = from + direction;
  if (from === -1 || to < 0 || to >= swatches.length) return swatches;

  const next = [...swatches];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

/** A new color near the anchor: turned around the wheel, with its own saturation and lightness. */
function makeVariation(
  anchor: { h: number; s: number },
  hueOffset: number,
  random: () => number
): Color {
  const hue = anchor.h + hueOffset + (random() - 0.5) * 20;
  const saturation = clamp(anchor.s + (random() - 0.5) * 40, 30, 95);
  const lightness = 25 + random() * 60;
  return hslToColor(hue, saturation, lightness);
}

/**
 * Gives every unlocked slot a new color. Locked colors are never touched.
 * The new colors follow a random color scheme (analogous, triadic, ...)
 * built around the first locked color, or around a random hue if none is locked.
 * `random` can be replaced in tests to get repeatable results.
 */
export function regenerate(
  swatches: Swatch[],
  random: () => number = Math.random
): Swatch[] {
  if (swatches.every((s) => s.locked)) return swatches;

  const firstLocked = swatches.find((s) => s.locked);
  const anchor = firstLocked
    ? toHsl(firstLocked.color)
    : { h: random() * 360, s: 55 + random() * 30 };
  const scheme = HUE_SCHEMES[Math.floor(random() * HUE_SCHEMES.length)];

  const used = new Set(
    swatches.filter((s) => s.locked).map((s) => s.color.hex)
  );
  let slot = 0;

  return swatches.map((swatch) => {
    if (swatch.locked) return swatch;

    const offset = scheme[slot % scheme.length];
    slot += 1;

    // Try a few times to avoid repeating a color that is already in the palette.
    let color = makeVariation(anchor, offset, random);
    for (let tries = 0; used.has(color.hex) && tries < 10; tries++) {
      color = makeVariation(anchor, offset, random);
    }
    used.add(color.hex);

    return { color, locked: false };
  });
}
