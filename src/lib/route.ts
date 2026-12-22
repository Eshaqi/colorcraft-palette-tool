export type RouteName = 'explore' | 'palettes';

/**
 * Turns location.hash into a route.
 * '#/palettes' -> 'palettes'. Anything empty or unknown shows Explore.
 */

export function parseRoute(hash: string): RouteName {
  const path = hash.replace(/^#\/?/, '');
  const firstPart = path.split(/[/?]/)[0];
  return firstPart === 'palettes' ? 'palettes' : 'explore';
}

export const ROUTE_HREF: Record<RouteName, string> = {
  explore: '#/',
  palettes: '#/palettes',
};

/** Changes the page. The browser adds a history entry, so Back works. */
export function navigateTo(route: RouteName) {
  window.location.hash = ROUTE_HREF[route];
}
