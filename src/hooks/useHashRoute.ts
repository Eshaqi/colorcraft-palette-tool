import { useSyncExternalStore } from 'react';
import { parseRoute, type RouteName } from '../lib/route';

//location.hash live outside React, so we subscribe to it
function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getSnapshot = () => window.location.hash;

/** The raw hash, like "#/palettes". Re-renders when it changes. */
export function useHash(): string {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export function useHashRoute(): RouteName {
  return parseRoute(useHash());
}
