import { useSyncExternalStore } from 'react';
import { parseRoute, type RouteName } from '../lib/route';

//location.hash live outside React, so we subscribe to it
function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getSnapshot = () => window.location.hash;

export function useHashRoute(): RouteName {
  const hash = useSyncExternalStore(subscribe, getSnapshot);
  return parseRoute(hash);
}
