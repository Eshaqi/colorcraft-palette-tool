import { describe, expect, it } from 'vitest';
import { hexToColor, makeColor } from './color';
import { getColorName } from './colorName';
import { CSS_COLOR_LIST, cssDisplayName } from './cssColors';

const name = (hex: string) => getColorName(hexToColor(hex)!);

describe('getColorName', () => {
  it('gives the CSS name for a color that matches exactly', () => {
    expect(name('#663399')).toEqual({ name: 'Rebecca purple', exact: true });
    expect(name('#ffc0cb')).toEqual({ name: 'Pink', exact: true });
    expect(name('#4b0082')).toEqual({ name: 'Indigo', exact: true });
    expect(name('#ff0000')).toEqual({ name: 'Red', exact: true });
  });

  it('gives the closest name, marked as not exact, for other colors', () => {
    expect(name('#663398')).toEqual({ name: 'Rebecca purple', exact: false });
    expect(name('#fe0000')).toEqual({ name: 'Red', exact: false });
    expect(name('#fafafa')).toEqual({ name: 'Snow', exact: false });
  });

  it('recognizes every CSS color as itself', () => {
    for (const { name: cssName, hex } of CSS_COLOR_LIST) {
      expect(name(hex), cssName).toEqual({
        name: cssDisplayName(cssName),
        exact: true,
      });
    }
  });

  it('keeps the same name for a color that is a tiny bit different', () => {
    for (const { name: cssName, hex } of CSS_COLOR_LIST) {
      const color = hexToColor(hex)!;
      const nudged = makeColor(
        color.r,
        color.g,
        Math.min(255, color.b + 1) === color.b ? color.b - 1 : color.b + 1
      );
      expect(getColorName(nudged).name, cssName).toBe(cssDisplayName(cssName));
    }
  });

  it('always answers, and with a readable name, for any color', () => {
    const known = new Set(CSS_COLOR_LIST.map((c) => cssDisplayName(c.name)));
    for (let r = 0; r <= 255; r += 51) {
      for (let g = 0; g <= 255; g += 51) {
        for (let b = 0; b <= 255; b += 51) {
          const result = getColorName(makeColor(r, g, b));
          expect(known.has(result.name), result.name).toBe(true);
          expect(result.name).toMatch(/^[A-Z]/);
        }
      }
    }
  });

  it('no longer calls purples "Navy" or pinks "Beige"', () => {
    expect(name('#663399').name).not.toBe('Navy');
    expect(name('#ffc4d0').name).not.toBe('Beige');
    expect(name('#4f0a80').name).not.toBe('Navy');
  });
});
