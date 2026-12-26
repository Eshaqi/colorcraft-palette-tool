import { describe, expect, it } from 'vitest';
import { parseRoute, ROUTE_HREF, tabOf, type TabRoute } from './route';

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

  it('recognizes shared palette links', () => {
    expect(parseRoute('#/p/5b3df5-14b8a6')).toBe('shared');
    expect(parseRoute('#/p/5b3df5-14b8a6?name=Brand')).toBe('shared');
    expect(parseRoute('#/p')).toBe('shared'); // shows a "link doesn't work" page
  });

  it('falls back to Explore for anything unknown', () => {
    expect(parseRoute('#/nope')).toBe('explore');
    expect(parseRoute('#/palettesX')).toBe('explore');
    expect(parseRoute('#/pizza')).toBe('explore');
  });
});

describe('ROUTE_HREF', () => {
  it('links that parseRoute understands, for every route', () => {
    for (const route of Object.keys(ROUTE_HREF) as TabRoute[]) {
      expect(parseRoute(ROUTE_HREF[route])).toBe(route);
    }
  });
});

describe('tabOf', () => {
  it('highlights Palettes for a shared palette and the same tab otherwise', () => {
    expect(tabOf('shared')).toBe('palettes');
    expect(tabOf('palettes')).toBe('palettes');
    expect(tabOf('explore')).toBe('explore');
  });
});
