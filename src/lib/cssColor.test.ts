import { describe, expect, it } from 'vitest';
import { hexToColor } from './color';
import {
  CSS_COLOR_LIST,
  CSS_COLORS,
  cssColorName,
  cssDisplayName,
  cssNameToHex,
} from './cssColors';

describe('CSS_COLORS', () => {
  it('has all 148 named colors of CSS', () => {
    expect(Object.keys(CSS_COLORS)).toHaveLength(148);
  });

  it('stores every color as lower case 6 digit hex', () => {
    for (const [name, hex] of Object.entries(CSS_COLORS)) {
      expect(hex, name).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('has the well known values', () => {
    expect(CSS_COLORS.rebeccapurple).toBe('#663399');
    expect(CSS_COLORS.tomato).toBe('#ff6347');
    expect(CSS_COLORS.navy).toBe('#000080');
    expect(CSS_COLORS.white).toBe('#ffffff');
    expect(CSS_COLORS.gray).toBe(CSS_COLORS.grey);
  });

  it('never has a name that could also be read as a hex code', () => {
    for (const name of Object.keys(CSS_COLORS)) {
      expect(hexToColor(name), name).toBeNull();
    }
  });
});

describe('cssNameToHex', () => {
  it('ignores capitals and spaces around the name', () => {
    expect(cssNameToHex('RebeccaPurple')).toBe('#663399');
    expect(cssNameToHex('  tomato ')).toBe('#ff6347');
  });

  it('returns undefined for anything that is not a color name', () => {
    expect(cssNameToHex('banana')).toBeUndefined();
    expect(cssNameToHex('')).toBeUndefined();
    expect(cssNameToHex('transparent')).toBeUndefined();
  });

  it('does not treat built-in object properties as colors', () => {
    for (const name of [
      'constructor',
      'toString',
      '__proto__',
      'hasOwnProperty',
    ]) {
      expect(cssNameToHex(name), name).toBeUndefined();
    }
  });
});

describe('cssColorName', () => {
  it('names a color that matches exactly', () => {
    expect(cssColorName(hexToColor('#663399')!)).toBe('rebeccapurple');
    expect(cssColorName(hexToColor('#ff6347')!)).toBe('tomato');
  });

  it('uses the first name when a color has two', () => {
    expect(cssColorName(hexToColor('#00ffff')!)).toBe('aqua');
    expect(cssColorName(hexToColor('#808080')!)).toBe('gray');
  });

  it('returns undefined for colors without a name', () => {
    expect(cssColorName(hexToColor('#5b3df5')!)).toBeUndefined();
  });
});

describe('CSS_COLOR_LIST', () => {
  it('lists each color once, even when it has two names', () => {
    const hexes = CSS_COLOR_LIST.map((c) => c.hex);
    expect(new Set(hexes).size).toBe(hexes.length);
    expect(hexes.length).toBeLessThan(Object.keys(CSS_COLORS).length);
    expect(CSS_COLOR_LIST.find((c) => c.hex === '#00ffff')?.name).toBe('aqua');
  });
});

describe('cssDisplayName', () => {
  it('capitalizes single words', () => {
    expect(cssDisplayName('red')).toBe('Red');
    expect(cssDisplayName('seashell')).toBe('Seashell');
    expect(cssDisplayName('burlywood')).toBe('Burlywood');
  });

  it('splits names that are several words', () => {
    expect(cssDisplayName('mediumvioletred')).toBe('Medium violet red');
    expect(cssDisplayName('aliceblue')).toBe('Alice blue');
    expect(cssDisplayName('lightgoldenrodyellow')).toBe(
      'Light goldenrod yellow'
    );
    expect(cssDisplayName('rebeccapurple')).toBe('Rebecca purple');
  });

  it('only ever adds spaces and capital letters (no typos)', () => {
    for (const name of Object.keys(CSS_COLORS)) {
      const shown = cssDisplayName(name);
      expect(shown.replaceAll(' ', '').toLowerCase(), name).toBe(name);
      expect(shown).toMatch(/^[A-Z][a-z ]+$/);
    }
  });
});
