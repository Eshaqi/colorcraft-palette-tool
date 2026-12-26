import type { Color } from '../types/color';
import type { Palette } from '../types/palette';
import { isColor, normalizeColor } from './color';

export const MAX_PALETTE_COLORS = 8;
export const MAX_PALETTE_NAME = 40;
/** Value used in "add to palette" menus for the palette open in the editor. */
export const EDITOR_TARGET = 'editor';

export type AddStatus = 'ok' | 'duplicate' | 'full';

/**Trims a name and cuts it to the maximum length */
export function normalizeName(name: string): string {
  return name.trim().slice(0, MAX_PALETTE_NAME);
}

export function createPalette(name: string, colors: Color[]): Palette {
  return {
    id: crypto.randomUUID(),
    name: normalizeName(name) || 'Untitled palette',
    colors,
    createdAt: Date.now(),
  };
}

/** "Palette 1", "Palette 2", ... the first number that is not used yet. */
export function nextDefaultName(existing: string[]): string {
  const taken = new Set(existing.map((n) => n.toLowerCase()));
  let n = 1;
  while (taken.has(`palette ${n}`)) n += 1;
  return `Palette ${n}`;
}

/** Keeps the name if it is free, otherwise adds " 2", " 3", ... to it. */
export function makeUniqueName(base: string, existing: string[]): string {
  const taken = new Set(existing.map((n) => n.toLowerCase()));
  const clean = normalizeName(base) || 'Untitled palette';
  if (!taken.has(clean.toLowerCase())) return clean;

  for (let n = 2; ; n += 1) {
    const suffix = ` ${n}`;
    const candidate =
      clean.slice(0, MAX_PALETTE_NAME - suffix.length).trimEnd() + suffix;
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
}

/**
 * The name for a palette that is being saved as a new one.
 * Empty names become "Palette N". A taken name gets a number: "Brand" becomes
 * "Brand 2", and an automatic name like "Palette 1" becomes the next free "Palette N".
 */
export function chooseNewName(typed: string, existing: string[]): string {
  const name = normalizeName(typed);
  if (!name) return nextDefaultName(existing);

  const taken = existing.some((n) => n.toLowerCase() === name.toLowerCase());
  if (!taken) return name;

  return /^palette \d+$/i.test(name)
    ? nextDefaultName(existing)
    : makeUniqueName(name, existing);
}

/** A new palette with the same colors and a name like "Brand copy". */
export function copyPalette(
  original: Palette,
  existingNames: string[]
): Palette {
  return {
    id: crypto.randomUUID(),
    name: makeUniqueName(`${original.name} copy`, existingNames),
    colors: [...original.colors],
    createdAt: Date.now(),
  };
}

export function getAddStatus(colors: Color[], color: Color): AddStatus {
  if (colors.length >= MAX_PALETTE_COLORS) return 'full';
  if (colors.some((c) => c.hex === color.hex)) return 'duplicate';
  return 'ok';
}

/** Returns the palette with the color added, or the same palette if it can't be. */
export function addColorToPalette(
  palette: Palette,
  color: Color
): { palette: Palette; status: AddStatus } {
  const status = getAddStatus(palette.colors, color);
  if (status !== 'ok') return { palette, status };
  return {
    palette: { ...palette, colors: [...palette.colors, color] },
    status,
  };
}

/**
 * Reads palettes back from storage. Broken entries are dropped instead of
 * crashing the app, and every color is re-validated.
 */
export function parsePalettes(raw: unknown): Palette[] | null {
  if (!Array.isArray(raw)) return null;

  const seen = new Set<string>();
  const palettes: Palette[] = [];

  for (const item of raw) {
    if (typeof item !== 'object' || item === null) continue;
    const p = item as Record<string, unknown>;

    if (
      typeof p.id !== 'string' ||
      p.id === '' ||
      seen.has(p.id) ||
      typeof p.name !== 'string' ||
      typeof p.createdAt !== 'number' ||
      !Array.isArray(p.colors)
    ) {
      continue;
    }

    seen.add(p.id);
    palettes.push({
      id: p.id,
      name: normalizeName(p.name) || 'Untitled palette',
      createdAt: p.createdAt,
      colors: p.colors
        .filter(isColor)
        .map(normalizeColor)
        .slice(0, MAX_PALETTE_COLORS),
    });
  }

  return palettes;
}

/**
 * A saved palette with exactly these colors in this order (names are ignored),
 * or undefined. Used to notice that a shared palette is already saved.
 */
export function findSavedMatch(
  palettes: Palette[],
  colors: Color[]
): Palette | undefined {
  return palettes.find(
    (p) =>
      p.colors.length === colors.length &&
      p.colors.every((c, i) => c.hex === colors[i].hex)
  );
}
