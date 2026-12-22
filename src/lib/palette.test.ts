import { describe, expect, it } from 'vitest';
import {
  createPalette,
  MAX_PALETTE_COLORS,
  MAX_PALETTE_NAME,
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
