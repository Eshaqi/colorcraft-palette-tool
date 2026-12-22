import type { Color } from '../types/color';
import type { Palette } from '../types/palette';
import { isColor, normalizeColor } from './color';

export const MAX_PALETTE_COLORS = 8;
export const MAX_PALETTE_NAME = 40;

export function createPalette(name: string, colors: Color[]): Palette {
  return {
    id: crypto.randomUUID(),
    name: name.trim().slice(0, MAX_PALETTE_NAME) || 'Untitled palette',
    colors,
    createdAt: Date.now(),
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
      name: p.name.slice(0, MAX_PALETTE_NAME),
      createdAt: p.createdAt,
      colors: p.colors
        .filter(isColor)
        .map(normalizeColor)
        .slice(0, MAX_PALETTE_COLORS),
    });
  }

  return palettes;
}
