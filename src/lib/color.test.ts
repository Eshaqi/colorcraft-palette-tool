import { describe, expect, it } from 'vitest';
import {
  getContrast,
  hexToColor,
  isColor,
  makeShades,
  parseColor,
  toHsl,
} from './color';
import { toCsv } from './export';

describe('parseColor', () => {
  it('parses 6 and 3 digit hex, with or without #', () => {
    expect(parseColor('#3498DB')?.hex).toBe('#3498db');
    expect(parseColor('3498db')?.hex).toBe('#3498db');
    expect(parseColor('#fff')?.hex).toBe('#ffffff');
    expect(parseColor('  #0af ')?.hex).toBe('#00aaff');
  });

  it('parses rgb with commas or spaces', () => {
    expect(parseColor('rgb(52,152,219)')).toEqual({
      hex: '#3498db',
      r: 52,
      g: 152,
      b: 219,
    });
    expect(parseColor('RGB(52 152 219)')?.hex).toBe('#3498db');
  });

  it('parses hsl', () => {
    expect(parseColor('hsl(0, 100%, 50%)')?.hex).toBe('#ff0000');
    expect(parseColor('hsl(210, 50%, 50%)')?.hex).toBe('#4080bf');
  });

  it('rejects invalid input (the old app accepted rgb(300,0,0))', () => {
    expect(parseColor('rgb(300,0,0)')).toBeNull();
    expect(parseColor('hsl(10, 120%, 50%)')).toBeNull();
    expect(parseColor('#12345')).toBeNull();
    expect(parseColor('banana')).toBeNull();
    expect(parseColor('')).toBeNull();
  });
});

describe('conversions', () => {
  it('round-trips hex -> hsl for primary colors', () => {
    expect(toHsl(hexToColor('#ff0000')!)).toEqual({ h: 0, s: 100, l: 50 });
    expect(toHsl(hexToColor('#00ff00')!)).toEqual({ h: 120, s: 100, l: 50 });
    expect(toHsl(hexToColor('#ffffff')!)).toEqual({ h: 0, s: 0, l: 100 });
  });
});

describe('contrast', () => {
  it('matches known WCAG values', () => {
    const white = getContrast(hexToColor('#ffffff')!);
    expect(white.black.ratio).toBeCloseTo(21, 0);
    expect(white.best).toBe('black');
    const violet = getContrast(hexToColor('#5b3df5')!);
    expect(violet.best).toBe('white');
    expect(violet.white.level).toBe('AA');
  });
});

describe('shades', () => {
  it('keeps the original color at baseIndex', () => {
    const c = hexToColor('#5b3df5')!;
    const { colors, baseIndex } = makeShades(c);
    expect(colors).toHaveLength(8);
    expect(colors[baseIndex]).toEqual(c);
  });
});

describe('storage + export compatibility', () => {
  it('validates stored colors', () => {
    expect(isColor({ hex: '#3498db', r: 52, g: 152, b: 219 })).toBe(true);
    expect(isColor({ hex: 'nope', r: 1, g: 2, b: 3 })).toBe(false);
    expect(isColor(null)).toBe(false);
  });

  it('writes the same CSV as the original app', () => {
    expect(toCsv([{ hex: '#3498db', r: 52, g: 152, b: 219 }])).toBe(
      'Hex,R,G,B\n#3498db,52,152,219'
    );
  });
});

describe('parseColor: more formats', () => {
  const close = (input: string, hex: string, tolerance = 1) => {
    const result = parseColor(input);
    const expected = hexToColor(hex)!;
    expect(result, input).not.toBeNull();
    for (const key of ['r', 'g', 'b'] as const) {
      expect(Math.abs(result![key] - expected[key]), input).toBeLessThanOrEqual(
        tolerance
      );
    }
  };

  it('reads CSS color names', () => {
    expect(parseColor('rebeccapurple')?.hex).toBe('#663399');
    expect(parseColor('  Tomato ')?.hex).toBe('#ff6347');
    expect(parseColor('banana')).toBeNull();
  });

  it('reads oklch in the usual ways', () => {
    close('oklch(62.8% 0.2577 29.23)', '#ff0000');
    close('oklch(0.628 0.2577 29.23)', '#ff0000');
    close('oklch(62.8%, 0.2577, 29.23)', '#ff0000');
    close('oklch(62.8% 0.2577 29.23deg)', '#ff0000');
    close('OKLCH(62.8% 0.2577 29.23 / 50%)', '#ff0000');
    close('oklch(100% 0 0)', '#ffffff', 0);
    close('oklch(0 0 0)', '#000000', 0);
  });

  it('wraps hue angles around the wheel', () => {
    expect(parseColor('oklch(62.8% 0.2577 389.23)')?.hex).toBe(
      parseColor('oklch(62.8% 0.2577 29.23)')?.hex
    );
    expect(parseColor('oklch(62.8% 0.2577 -330.77)')?.hex).toBe(
      parseColor('oklch(62.8% 0.2577 29.23)')?.hex
    );
  });

  it('rejects oklch values that make no sense', () => {
    for (const input of [
      'oklch(2 0 0)',
      'oklch(101% 0 0)',
      'oklch(50% -0.1 0)',
      'oklch(50% 0.9 0)',
      'oklch(50%)',
      'oklch(50% 0.1 0 0)',
      'oklch(a b c)',
      'oklch()',
      'oklch(50% 0.1 1e3)',
    ]) {
      expect(parseColor(input), input).toBeNull();
    }
  });

  it('reads hsb and hsv', () => {
    expect(parseColor('hsb(0, 100%, 100%)')?.hex).toBe('#ff0000');
    expect(parseColor('hsv(120 100 100)')?.hex).toBe('#00ff00');
    expect(parseColor('hsb(240deg, 100%, 100%)')?.hex).toBe('#0000ff');
    expect(parseColor('hsb(0, 101%, 50%)')).toBeNull();
    expect(parseColor('hsb(0, 100%)')).toBeNull();
  });

  it('reads cmyk', () => {
    expect(parseColor('cmyk(0%, 100%, 100%, 0%)')?.hex).toBe('#ff0000');
    expect(parseColor('cmyk(0, 0, 0, 100)')?.hex).toBe('#000000');
    expect(parseColor('cmyk(0%, 0%, 0%, 0%)')?.hex).toBe('#ffffff');
    expect(parseColor('cmyk(0%, 0%, 0%)')).toBeNull();
    expect(parseColor('cmyk(0%, 0%, 0%, 120%)')).toBeNull();
  });
});
