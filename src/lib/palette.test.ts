import { describe, expect, it } from 'vitest';
import {
  addColorToPalette,
  chooseNewName,
  copyPalette,
  createPalette,
  findSavedMatch,
  makeUniqueName,
  MAX_PALETTE_COLORS,
  MAX_PALETTE_NAME,
  nextDefaultName,
  normalizeName,
  parsePalettes,
} from './palette';

const violet = { hex: '#5b3df5', r: 91, g: 61, b: 245 };
const teal = { hex: '#14b8a6', r: 20, g: 184, b: 166 };

describe('createPalette', () => {
  it('trims the name and falls back to a default', () => {
    expect(createPalette('   Brand  ', [violet]).name).toBe('Brand');
    expect(createPalette('   ', [violet]).name).toBe('Untitled palette');
  });

  it('gives every palette its own id', () => {
    const a = createPalette('A', [violet]);
    const b = createPalette('A', [violet]);
    expect(a.id).not.toBe(b.id);
    expect(typeof a.createdAt).toBe('number');
  });
});

describe('parsePalettes', () => {
  const valid = {
    id: 'a',
    name: 'Brand',
    createdAt: 1,
    colors: [violet, teal],
  };

  it('returns null when the stored value is not a list', () => {
    expect(parsePalettes({})).toBeNull();
    expect(parsePalettes('nope')).toBeNull();
    expect(parsePalettes(null)).toBeNull();
  });

  it('keeps valid palettes', () => {
    expect(parsePalettes([valid])).toEqual([valid]);
  });

  it('drops broken entries and duplicate ids', () => {
    const result = parsePalettes([
      valid,
      { nope: true },
      null,
      42,
      { ...valid, name: 'Same id again' },
      { ...valid, id: '' },
      { ...valid, id: 'b', createdAt: 'yesterday' },
    ]);
    expect(result).toEqual([valid]);
  });

  it('removes invalid colors and repairs the rest', () => {
    const [p] = parsePalettes([
      {
        ...valid,
        colors: [{ hex: '#5B3DF5', r: 1, g: 1, b: 1 }, { hex: 'zzz' }, teal],
      },
    ])!;
    expect(p.colors).toEqual([violet, teal]);
  });

  it('limits name length and number of colors', () => {
    const many = Array.from({ length: 12 }, () => violet);
    const [p] = parsePalettes([
      { ...valid, name: 'x'.repeat(100), colors: many },
    ])!;
    expect(p.name).toHaveLength(MAX_PALETTE_NAME);
    expect(p.colors).toHaveLength(MAX_PALETTE_COLORS);
  });
});

describe('names', () => {
  it('normalizeName trims and limits the length', () => {
    expect(normalizeName('  Brand  ')).toBe('Brand');
    expect(normalizeName('x'.repeat(100))).toHaveLength(MAX_PALETTE_NAME);
  });

  it('nextDefaultName picks the first free number', () => {
    expect(nextDefaultName([])).toBe('Palette 1');
    expect(nextDefaultName(['Palette 1', 'Palette 2'])).toBe('Palette 3');
    expect(nextDefaultName(['Palette 2'])).toBe('Palette 1');
    expect(nextDefaultName(['Palette 1'])).toBe('Palette 2');
  });

  it('makeUniqueName only changes names that are taken', () => {
    expect(makeUniqueName('Brand', [])).toBe('Brand');
    expect(makeUniqueName('Brand', ['Brand'])).toBe('Brand 2');
    expect(makeUniqueName('Brand', ['brand', 'Brand 2'])).toBe('Brand 3');
    expect(makeUniqueName('   ', [])).toBe('Untitled palette');
  });

  it('makeUniqueName keeps the result inside the length limit', () => {
    const long = 'x'.repeat(MAX_PALETTE_NAME);
    const result = makeUniqueName(long, [long]);
    expect(result.length).toBeLessThanOrEqual(MAX_PALETTE_NAME);
    expect(result.endsWith(' 2')).toBe(true);
  });
});

describe('chooseNewName', () => {
  it('uses the next automatic name when empty', () => {
    expect(chooseNewName('', ['Palette 1'])).toBe('Palette 2');
    expect(chooseNewName('   ', [])).toBe('Palette 1');
  });

  it('keeps a free name, even one that looks automatic', () => {
    expect(chooseNewName('Brand', ['Palette 1'])).toBe('Brand');
    expect(chooseNewName('Palette 7', ['Palette 1'])).toBe('Palette 7');
  });

  it('numbers a taken custom name', () => {
    expect(chooseNewName('Brand', ['Brand'])).toBe('Brand 2');
  });

  it('gives a taken automatic name the next free automatic name', () => {
    expect(chooseNewName('Palette 1', ['Palette 1'])).toBe('Palette 2');
    expect(chooseNewName('palette 2', ['Palette 1', 'Palette 2'])).toBe(
      'Palette 3'
    );
  });
});

describe('copyPalette', () => {
  const original = createPalette('Brand', [violet, teal]);

  it('copies the colors with a new id and a "copy" name', () => {
    const copy = copyPalette(original, ['Brand']);
    expect(copy.id).not.toBe(original.id);
    expect(copy.name).toBe('Brand copy');
    expect(copy.colors).toEqual(original.colors);
    expect(copy.colors).not.toBe(original.colors);
  });

  it('numbers further copies', () => {
    expect(copyPalette(original, ['Brand', 'Brand copy']).name).toBe(
      'Brand copy 2'
    );
  });
});

describe('addColorToPalette', () => {
  const gold = { hex: '#f2b51d', r: 242, g: 181, b: 29 };
  const base = createPalette('Brand', [violet, teal]);

  it('adds a new color to the end', () => {
    const { palette, status } = addColorToPalette(base, gold);
    expect(status).toBe('ok');
    expect(palette.colors).toEqual([violet, teal, gold]);
    expect(base.colors).toHaveLength(2);
  });

  it('refuses duplicates', () => {
    const result = addColorToPalette(base, violet);
    expect(result.status).toBe('duplicate');
    expect(result.palette).toBe(base);
  });

  it('refuses a color when the palette is full', () => {
    const full = createPalette(
      'Full',
      Array.from({ length: MAX_PALETTE_COLORS }, (_, i) => ({
        hex: `#0${i}0000`,
        r: i,
        g: 0,
        b: 0,
      }))
    );
    expect(addColorToPalette(full, gold).status).toBe('full');
  });
});

describe('findSavedMatch', () => {
  const gold = { hex: '#f2b51d', r: 242, g: 181, b: 29 };
  const brand = createPalette('Brand', [violet, teal]);
  const other = createPalette('Other', [violet, gold]);

  it('finds a palette with the same colors, whatever its name', () => {
    expect(findSavedMatch([other, brand], [violet, teal])).toBe(brand);
  });

  it('needs the same colors in the same order', () => {
    expect(findSavedMatch([brand], [teal, violet])).toBeUndefined();
  });

  it('does not match a palette with more or fewer colors', () => {
    expect(findSavedMatch([brand], [violet, teal, gold])).toBeUndefined();
    expect(findSavedMatch([brand], [violet])).toBeUndefined();
  });

  it('returns undefined when nothing is saved', () => {
    expect(findSavedMatch([], [violet, teal])).toBeUndefined();
  });
});
