/** The pages that have a tab in the header. */
export type TabRoute = 'explore' | 'palettes';
/** Every page, including a palette opened from a shared link. */
export type RouteName = TabRoute | 'shared';

/**
 * Turns location.hash into a route.
 * '#/palettes' -> 'palettes', '#/p/...' -> 'shared'.
 * Anything empty or unknown shows Explore.
 */
export function parseRoute(hash: string): RouteName {
  const path = hash.replace(/^#\/?/, '');
  const firstPart = path.split(/[/?]/)[0];
  if (firstPart === 'palettes') return 'palettes';
  if (firstPart === 'p') return 'shared';
  return 'explore';
}

/** Which tab to highlight for a page. A shared palette belongs to Palettes. */
export const tabOf = (route: RouteName): TabRoute =>
  route === 'shared' ? 'palettes' : route;

export const ROUTE_HREF: Record<TabRoute, string> = {
  explore: '#/',
  palettes: '#/palettes',
};

/** Changes the page. The browser adds a history entry, so Back works. */
export function navigateTo(route: TabRoute) {
  window.location.hash = ROUTE_HREF[route];
}
