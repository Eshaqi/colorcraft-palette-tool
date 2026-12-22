import { describe, expect, it } from 'vitest';
import { parseRoute, ROUTE_HREF, type RouteName } from './route';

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

describe('ROUTE_HREF', () => {
  it('links that parseRoute understands, for every route', () => {
    for (const route of Object.keys(ROUTE_HREF) as RouteName[]) {
      expect(parseRoute(ROUTE_HREF[route])).toBe(route);
    }
  });
});
