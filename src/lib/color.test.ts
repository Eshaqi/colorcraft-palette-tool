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
