import type { Color } from '../types/color';
import { hexToColor } from './color';
import { MAX_PALETTE_COLORS, normalizeName } from './palette';

export interface SharedPalette {
  name: string;
  colors: Color[];
}

export const MIN_SHARED_COLORS = 2;
/** Links longer than this are ignored. A real link is under 150 characters. */
export const MAX_SHARE_LENGTH = 1000;
export const DEFAULT_SHARED_NAME = 'Shared palette';

const SHARE_PREFIX = '#/p/';
const HEX_PART = /^[0-9a-f]{6}$/i;
// Control characters (line breaks, tabs, ...) have no place in a name.
const CONTROL_CHARACTERS = /\p{Cc}/gu;

function cleanName(name: string): string {
  return normalizeName(name.replace(CONTROL_CHARACTERS, ''));
}

/**
 * The part of a link after the page address, for example
 * "#/p/5b3df5-14b8a6-f2b51d?name=Brand".
 */
export function encodeShare(name: string, colors: Color[]): string {
  const path = colors
    .slice(0, MAX_PALETTE_COLORS)
    .map((c) => c.hex.slice(1).toLowerCase())
    .join('-');
  const clean = cleanName(name);
  const query = clean ? `?${new URLSearchParams({ name: clean })}` : '';
  return `${SHARE_PREFIX}${path}${query}`;
}

/** The full link: the page address (without any old hash) plus the palette. */
export function buildShareUrl(
  pageUrl: string,
  name: string,
  colors: Color[]
): string {
  return pageUrl.split('#')[0] + encodeShare(name, colors);
}

/**
 * Reads a palette from a link. A link is input from outside, so it is never
 * trusted: bad colors are dropped, extra colors and long names are cut, and
 * anything that doesn't leave a usable palette returns null.
 */
export function decodeShare(hash: string): SharedPalette | null {
  if (hash.length > MAX_SHARE_LENGTH || !hash.startsWith(SHARE_PREFIX)) {
    return null;
  }

  const rest = hash.slice(SHARE_PREFIX.length);
  const queryStart = rest.indexOf('?');
  const path = (queryStart === -1 ? rest : rest.slice(0, queryStart)).replace(
    /\/+$/,
    ''
  );
  const query = queryStart === -1 ? '' : rest.slice(queryStart + 1);

  const seen = new Set<string>();
  const colors: Color[] = [];
  for (const part of path.split('-')) {
    if (colors.length >= MAX_PALETTE_COLORS) break;
    if (!HEX_PART.test(part)) continue;
    const color = hexToColor(part);
    if (!color || seen.has(color.hex)) continue;
    seen.add(color.hex);
    colors.push(color);
  }
  if (colors.length < MIN_SHARED_COLORS) return null;

  const name = cleanName(new URLSearchParams(query).get('name') ?? '');
  return { name: name || DEFAULT_SHARED_NAME, colors };
}
