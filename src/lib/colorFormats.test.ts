import { describe, expect, it } from 'vitest';
import { hexToColor, makeColor, parseColor } from './color';
import {
  cmykToRgb,
  formatCmyk,
  formatHsb,
  formatOklch,
  hsbToRgb,
  oklchToRgb,
  rgbToCmyk,
  rgbToHsb,
  rgbToOklch,
} from './colorFormats';

const c = (hex: string) => hexToColor(hex)!;

/** Every 15th step of each channel: 5,832 colors including black, white and grays. */
const grid: [number, number, number][] = [];
for (let r = 0; r <= 255; r += 15) {
  for (let g = 0; g <= 255; g += 15) {
    for (let b = 0; b <= 255; b += 15) grid.push([r, g, b]);
  }
}

const channelError = (a: { r: number; g: number; b: number }, b: typeof a) =>
  Math.max(Math.abs(a.r - b.r), Math.abs(a.g - b.g), Math.abs(a.b - b.b));

describe('OKLCH', () => {
  it('matches the published values for red, green and blue', () => {
    const red = rgbToOklch(255, 0, 0);
    expect(red.l).toBeCloseTo(0.628, 3);
    expect(red.c).toBeCloseTo(0.2577, 3);
    expect(red.h).toBeCloseTo(29.23, 1);

    const green = rgbToOklch(0, 255, 0);
    expect(green.l).toBeCloseTo(0.8664, 3);
    expect(green.c).toBeCloseTo(0.2948, 3);
    expect(green.h).toBeCloseTo(142.5, 1);

    const blue = rgbToOklch(0, 0, 255);
    expect(blue.l).toBeCloseTo(0.452, 3);
    expect(blue.c).toBeCloseTo(0.3132, 3);
    expect(blue.h).toBeCloseTo(264.05, 1);
  });

  it('puts white at full lightness and grays at zero chroma and hue', () => {
    expect(rgbToOklch(255, 255, 255).l).toBeCloseTo(1, 4);
    for (const v of [0, 64, 128, 255]) {
      const gray = rgbToOklch(v, v, v);
      expect(gray.c).toBeLessThan(1e-4);
      expect(gray.h).toBe(0);
    }
  });

  it('converts back to exactly the same color, for thousands of colors', () => {
    for (const [r, g, b] of grid) {
      const { l, c: chroma, h } = rgbToOklch(r, g, b);
      const back = oklchToRgb(l, chroma, h);
      expect(Math.round(back[0])).toBe(r);
      expect(Math.round(back[1])).toBe(g);
      expect(Math.round(back[2])).toBe(b);
    }
  });

  it('squeezes colors a screen cannot show into range', () => {
    const [r, g, b] = oklchToRgb(0.7, 0.4, 150);
    for (const v of [r, g, b]) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(255);
    }
  });

  it('shows text that reads back to within 1 step', () => {
    for (const [r, g, b] of grid) {
      const color = makeColor(r, g, b);
      const back = parseColor(formatOklch(color))!;
      expect(channelError(color, back)).toBeLessThanOrEqual(1);
    }
  });

  it('formats like the CSS examples', () => {
    expect(formatOklch(c('#ff0000'))).toBe('oklch(62.80% 0.2577 29.23)');
    expect(formatOklch(c('#5b3df5'))).toBe('oklch(52.25% 0.2549 280.33)');
    expect(formatOklch(c('#ffffff'))).toBe('oklch(100.00% 0.0000 0.00)');
    expect(formatOklch(c('#000000'))).toBe('oklch(0.00% 0.0000 0.00)');
  });
});

describe('HSB', () => {
  it('gives the known values', () => {
    expect(rgbToHsb(255, 0, 0)).toEqual({ h: 0, s: 100, b: 100 });
    expect(rgbToHsb(0, 255, 0)).toEqual({ h: 120, s: 100, b: 100 });
    expect(rgbToHsb(255, 255, 255)).toEqual({ h: 0, s: 0, b: 100 });
    expect(rgbToHsb(0, 0, 0)).toEqual({ h: 0, s: 0, b: 0 });
    const violet = rgbToHsb(91, 61, 245);
    expect(Math.round(violet.h)).toBe(250);
    expect(Math.round(violet.s)).toBe(75);
    expect(Math.round(violet.b)).toBe(96);
  });

  it('converts back to the same color, for thousands of colors', () => {
    for (const [r, g, b] of grid) {
      const hsb = rgbToHsb(r, g, b);
      const back = hsbToRgb(hsb.h, hsb.s, hsb.b);
      expect(Math.round(back[0])).toBe(r);
      expect(Math.round(back[1])).toBe(g);
      expect(Math.round(back[2])).toBe(b);
    }
  });

  it('shows whole numbers that read back to within 3 steps', () => {
    for (const [r, g, b] of grid) {
      const color = makeColor(r, g, b);
      const back = parseColor(formatHsb(color))!;
      expect(channelError(color, back)).toBeLessThanOrEqual(3);
    }
  });

  it('never shows a hue of 360', () => {
    expect(formatHsb(makeColor(255, 0, 1))).toBe('hsb(0, 100%, 100%)');
  });
});

describe('CMYK', () => {
  it('gives the known values', () => {
    expect(rgbToCmyk(0, 0, 0)).toEqual({ c: 0, m: 0, y: 0, k: 100 });
    expect(rgbToCmyk(255, 255, 255)).toEqual({ c: 0, m: 0, y: 0, k: 0 });
    expect(rgbToCmyk(255, 0, 0)).toEqual({ c: 0, m: 100, y: 100, k: 0 });
    expect(formatCmyk(c('#5b3df5'))).toBe('cmyk(63%, 75%, 0%, 4%)');
  });

  it('converts back to the same color, for thousands of colors', () => {
    for (const [r, g, b] of grid) {
      const { c: cy, m, y, k } = rgbToCmyk(r, g, b);
      const back = cmykToRgb(cy, m, y, k);
      expect(Math.round(back[0])).toBe(r);
      expect(Math.round(back[1])).toBe(g);
      expect(Math.round(back[2])).toBe(b);
    }
  });

  it('shows whole percents that read back to within 2 steps', () => {
    for (const [r, g, b] of grid) {
      const color = makeColor(r, g, b);
      const back = parseColor(formatCmyk(color))!;
      expect(channelError(color, back)).toBeLessThanOrEqual(2);
    }
  });
});
