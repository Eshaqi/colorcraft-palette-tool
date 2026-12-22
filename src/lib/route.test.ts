import { describe, expect, it } from 'vitest';
import { parseRoute } from './route';

describe('parseRoute', () => {
  it('shows Explore for empty and root hashes', () => {
    expect(parseRoute('')).toBe('explore');
    expect(parseRoute('#')).toBe('explore');
    expect(parseRoute('#/')).toBe('explore');
  });

  it('recognizes the palettes route', () => {
    expect(parseRoute('#/palettes')).toBe('palettes');
    expect(parseRoute('#/palettes/')).toBe('palettes');
    expect(parseRoute('#/palettes?name=Brand')).toBe('palettes');
    expect(parseRoute('#palettes')).toBe('palettes');
  });

  it('falls back to Explore for anything unknown', () => {
    expect(parseRoute('#/nope')).toBe('explore');
    expect(parseRoute('#/palettesX')).toBe('explore');
  });
});
