import { describe, expect, it } from 'vitest';
import { hexToColor, toHsl } from './color';
import { generateHarmony, HARMONIES } from './harmony';

const hexes = (colors: { hex: string }[]) => colors.map((c) => c.hex);
const red = hexToColor('#ff0000')!;

describe('generateHarmony (hue-based)', () => {
  it('complementary: opposite on the wheel', () => {
    expect(hexes(generateHarmony(red, 'complementary'))).toEqual([
      '#ff0000',
      '#00ffff',
    ]);
  });

  it('analogous: 30 degrees either side, base in the middle', () => {
    expect(hexes(generateHarmony(red, 'analogous'))).toEqual([
      '#ff0080',
      '#ff0000',
      '#ff8000',
    ]);
  });

  it('triadic: 120 degrees apart', () => {
    expect(hexes(generateHarmony(red, 'triadic'))).toEqual([
      '#ff0000',
      '#00ff00',
      '#0000ff',
    ]);
  });

  it('split complementary: the two neighbors of the opposite', () => {
    expect(hexes(generateHarmony(red, 'split-complementary'))).toEqual([
      '#ff0000',
      '#00ff80',
      '#0080ff',
    ]);
  });

  it('tetradic: a rectangle on the wheel', () => {
    expect(hexes(generateHarmony(red, 'tetradic'))).toEqual([
      '#ff0000',
      '#ffff00',
      '#00ffff',
      '#0000ff',
    ]);
  });

  it('keeps the base exactly, even when HSL rounding would change it', () => {
    const violet = hexToColor('#5b3df5')!;
    for (const { id } of HARMONIES) {
      expect(generateHarmony(violet, id)).toContainEqual(violet);
    }
  });
});

describe('generateHarmony (monochromatic)', () => {
  it('returns five colors from light to dark with the base included', () => {
    const violet = hexToColor('#5b3df5')!;
    const colors = generateHarmony(violet, 'monochromatic');
    expect(colors).toHaveLength(5);
    expect(colors).toContainEqual(violet);

    const lightness = colors.map((c) => toHsl(c).l);
    expect(lightness).toEqual([...lightness].sort((a, b) => b - a));
  });

  it('stays ordered for white and black', () => {
    for (const hex of ['#ffffff', '#000000']) {
      const base = hexToColor(hex)!;
      const colors = generateHarmony(base, 'monochromatic');
      expect(colors).toHaveLength(5);
      expect(colors).toContainEqual(base);
      const lightness = colors.map((c) => toHsl(c).l);
      expect(lightness).toEqual([...lightness].sort((a, b) => b - a));
    }
  });
});

describe('edge cases', () => {
  it('returns only the base for grays (no hue to rotate)', () => {
    const gray = hexToColor('#777777')!;
    expect(generateHarmony(gray, 'triadic')).toEqual([gray]);
    expect(generateHarmony(gray, 'complementary')).toEqual([gray]);
  });

  it('describes every harmony', () => {
    const ids = HARMONIES.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const h of HARMONIES) {
      expect(h.label).not.toBe('');
      expect(h.description).not.toBe('');
    }
  });
});
