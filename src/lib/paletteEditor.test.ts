import { describe, expect, it } from 'vitest';
import { hexToColor, toHsl } from './color';
import {
  addColor,
  canAddColor,
  MAX_EDITOR_COLORS,
  MIN_EDITOR_COLORS,
  moveColor,
  regenerate,
  removeColor,
  toColors,
  toggleLock,
  toSwatches,
  type Swatch,
} from './paletteEditor';

const c = (hex: string) => hexToColor(hex)!;
const palette = (...hexes: string[]) => toSwatches(hexes.map(c));
const hexesOf = (swatches: Swatch[]) => toColors(swatches).map((x) => x.hex);

/** Small seeded random generator, so "random" tests give the same result every run. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('adding colors', () => {
  it('adds a new color at the end, unlocked', () => {
    const next = addColor(palette('#ff0000', '#00ff00'), c('#0000ff'));
    expect(hexesOf(next)).toEqual(['#ff0000', '#00ff00', '#0000ff']);
    expect(next[2].locked).toBe(false);
  });

  it('refuses duplicates and a full palette (and returns the same array)', () => {
    const two = palette('#ff0000', '#00ff00');
    expect(canAddColor(two, c('#ff0000'))).toBe('duplicate');
    expect(addColor(two, c('#ff0000'))).toBe(two);

    const full = toSwatches(
      Array.from({ length: MAX_EDITOR_COLORS }, (_, i) =>
        c(`#${(i + 1).toString(16).padStart(2, '0')}0000`)
      )
    );
    expect(canAddColor(full, c('#ffffff'))).toBe('full');
    expect(addColor(full, c('#ffffff'))).toBe(full);
  });
});

describe('removing, locking and moving', () => {
  const three = palette('#ff0000', '#00ff00', '#0000ff');

  it('removes a color but never goes below the minimum', () => {
    expect(hexesOf(removeColor(three, '#00ff00'))).toEqual([
      '#ff0000',
      '#0000ff',
    ]);
    const two = palette('#ff0000', '#00ff00');
    expect(two).toHaveLength(MIN_EDITOR_COLORS);
    expect(removeColor(two, '#ff0000')).toBe(two);
  });

  it('toggles the lock on one color only', () => {
    const locked = toggleLock(three, '#00ff00');
    expect(locked.map((s) => s.locked)).toEqual([false, true, false]);
    expect(toggleLock(locked, '#00ff00').map((s) => s.locked)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('moves a color and stops at the ends', () => {
    expect(hexesOf(moveColor(three, '#ff0000', 1))).toEqual([
      '#00ff00',
      '#ff0000',
      '#0000ff',
    ]);
    expect(hexesOf(moveColor(three, '#0000ff', -1))).toEqual([
      '#ff0000',
      '#0000ff',
      '#00ff00',
    ]);
    expect(moveColor(three, '#ff0000', -1)).toBe(three);
    expect(moveColor(three, '#0000ff', 1)).toBe(three);
  });

  it('keeps locks attached to their colors when moving', () => {
    const next = moveColor(toggleLock(three, '#ff0000'), '#ff0000', 1);
    expect(next.map((s) => [s.color.hex, s.locked])).toEqual([
      ['#00ff00', false],
      ['#ff0000', true],
      ['#0000ff', false],
    ]);
  });
});

describe('regenerate', () => {
  const start = palette('#5b3df5', '#14b8a6', '#f2b51d', '#e5484d', '#0ea5e9');

  it('never changes locked colors, in any of many random runs', () => {
    const withLocks = toggleLock(toggleLock(start, '#5b3df5'), '#f2b51d');
    for (let seed = 1; seed <= 200; seed++) {
      const next = regenerate(withLocks, seeded(seed));
      expect(next[0]).toBe(withLocks[0]);
      expect(next[2]).toBe(withLocks[2]);
      expect(next).toHaveLength(start.length);
    }
  });

  it('changes the unlocked colors and keeps them unlocked', () => {
    const next = regenerate(start, seeded(7));
    expect(hexesOf(next)).not.toEqual(hexesOf(start));
    expect(next.every((s) => !s.locked)).toBe(true);
  });

  it('gives every color a different value', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const hexes = hexesOf(regenerate(start, seeded(seed)));
      expect(new Set(hexes).size).toBe(hexes.length);
    }
  });

  it('keeps saturation and lightness in a usable range', () => {
    for (let seed = 1; seed <= 100; seed++) {
      for (const swatch of regenerate(start, seeded(seed))) {
        const { s, l } = toHsl(swatch.color);
        expect(s).toBeGreaterThanOrEqual(25);
        expect(l).toBeGreaterThanOrEqual(20);
        expect(l).toBeLessThanOrEqual(90);
      }
    }
  });

  it('is repeatable with the same seed', () => {
    expect(hexesOf(regenerate(start, seeded(42)))).toEqual(
      hexesOf(regenerate(start, seeded(42)))
    );
  });

  it('does nothing when everything is locked', () => {
    const allLocked = start.map((s) => ({ ...s, locked: true }));
    expect(regenerate(allLocked)).toBe(allLocked);
  });
});
