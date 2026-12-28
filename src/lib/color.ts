import type { Color, WcagLevel } from '../types/color';
import { cmykToRgb, hsbToRgb, oklchToRgb } from './colorFormats';
import { cssNameToHex } from './cssColors';

export const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

const toHexPart = (n: number) =>
  clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');

export function makeColor(r: number, g: number, b: number): Color {
  const rr = clamp(Math.round(r), 0, 255);
  const gg = clamp(Math.round(g), 0, 255);
  const bb = clamp(Math.round(b), 0, 255);
  return {
    hex: `#${toHexPart(rr)}${toHexPart(gg)}${toHexPart(bb)}`,
    r: rr,
    g: gg,
    b: bb,
  };
}

export function hexToColor(hex: string): Color | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let h = m[1].toLowerCase();
  if (h.length === 3)
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  return makeColor(
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  );
}

export function hslToColor(h: number, s: number, l: number): Color {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 100) / 100;
  const lig = clamp(l, 0, 100) / 100;
  const k = (n: number) => (n + hue / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) =>
    lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return makeColor(f(0) * 255, f(8) * 255, f(4) * 255);
}

export function toHsl({ r, g, b }: Color): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

const toNumber = (token: string): number | null =>
  NUMBER.test(token) ? Number(token) : null;

/** "75%" and "75" both mean 75. */
const toPercent = (token: string): number | null =>
  toNumber(token.replace(/%$/, ''));

/**
 * The values inside "name(...)", split on commas or spaces. Anything after a
 * "/" (the transparency part) is ignored. Returns null if it isn't that function.
 */
function functionArgs(value: string, name: string): string[] | null {
  const match = new RegExp(`^${name}\\(\\s*([^)]*?)\\s*\\)$`, 'i').exec(value);
  if (!match) return null;
  return match[1]
    .split('/')[0]
    .split(/[\s,]+/)
    .filter(Boolean);
}

const inRange = (n: number | null, min: number, max: number): n is number =>
  n !== null && n >= min && n <= max;

/** "62.8%" and "0.628" both mean the same lightness. */
function toLightness(token: string): number | null {
  if (!token.endsWith('%')) return toNumber(token);
  const percent = toPercent(token);
  return percent === null ? null : percent / 100;
}

function parseOklch(args: string[]): Color | null {
  if (args.length !== 3) return null;
  const l = toLightness(args[0]);
  const c = toNumber(args[1]);
  const h = toNumber(args[2].replace(/deg$/i, ''));
  if (!inRange(l, 0, 1) || !inRange(c, 0, 0.5) || h === null) return null;
  return makeColor(...oklchToRgb(l, c, h));
}

function parseHsb(args: string[]): Color | null {
  if (args.length !== 3) return null;
  const h = toNumber(args[0].replace(/deg$/i, ''));
  const s = toPercent(args[1]);
  const b = toPercent(args[2]);
  if (h === null || !inRange(s, 0, 100) || !inRange(b, 0, 100)) return null;
  return makeColor(...hsbToRgb(h, s, b));
}

function parseCmyk(args: string[]): Color | null {
  if (args.length !== 4) return null;
  const [c, m, y, k] = args.map(toPercent);
  if (![c, m, y, k].every((n) => inRange(n, 0, 100))) return null;
  return makeColor(...cmykToRgb(c!, m!, y!, k!));
}

/**
 * Accepts HEX ("#5b3df5", "5b3df5", "#fff"), "rgb(91, 61, 245)", "rgb(91 61 245)",
 * "hsl(250, 90%, 60%)", "oklch(52.25% 0.2549 280.33)", "hsb(250, 75%, 96%)",
 * "cmyk(63%, 75%, 0%, 4%)" and CSS color names like "rebeccapurple".
 * Returns null when invalid.
 */

export function parseColor(input: string): Color | null {
  const value = input.trim();
  if (!value) return null;

  const hex = hexToColor(value);
  if (hex) return hex;

  const rgb =
    /^rgb\(\s*(\d{1,3})\s*(?:,\s*|\s+)(\d{1,3})\s*(?:,\s*|\s+)(\d{1,3})\s*\)$/i.exec(
      value
    );
  if (rgb) {
    const [r, g, b] = [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
    if (r > 255 || g > 255 || b > 255) return null;
    return makeColor(r, g, b);
  }

  const hsl =
    /^hsl\(\s*(-?\d{1,3}(?:\.\d+)?)(?:deg)?\s*(?:,\s*|\s+)(\d{1,3}(?:\.\d+)?)%\s*(?:,\s*|\s+)(\d{1,3}(?:\.\d+)?)%\s*\)$/i.exec(
      value
    );
  if (hsl) {
    const [h, s, l] = [Number(hsl[1]), Number(hsl[2]), Number(hsl[3])];
    if (s > 100 || l > 100) return null;
    return hslToColor(h, s, l);
  }

  const oklch = functionArgs(value, 'oklch');
  if (oklch) return parseOklch(oklch);

  const hsb = functionArgs(value, 'hs[bv]');
  if (hsb) return parseHsb(hsb);

  const cmyk = functionArgs(value, 'cmyk');
  if (cmyk) return parseCmyk(cmyk);

  const named = cssNameToHex(value);
  return named ? hexToColor(named) : null;
}

/** Runtime check for data coming back from localStorage. */
export function isColor(value: unknown): value is Color {
  if (typeof value !== 'object' || value === null) return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.hex === 'string' &&
    /^#[0-9a-f]{6}$/i.test(c.hex) &&
    [c.r, c.g, c.b].every((n) => typeof n === 'number' && n >= 0 && n <= 255)
  );
}

/** Rebuild from the hex so stored data is always internally consistent. */
export function normalizeColor(color: Color): Color {
  return hexToColor(color.hex) ?? color;
}

export const formatHex = (c: Color) => c.hex.toUpperCase();
export const formatRgb = (c: Color) => `rgb(${c.r}, ${c.g}, ${c.b})`;
export const formatHsl = (c: Color) => {
  const { h, s, l } = toHsl(c);
  return `hsl(${h}, ${s}%, ${l}%)`;
};

/* ---------- WCAG contrast ---------- */

function relativeLuminance({ r, g, b }: Color): number {
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

const WHITE = makeColor(255, 255, 255);
const BLACK = makeColor(0, 0, 0);

export function contrastRatio(a: Color, b: Color): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x
  );
  return (hi + 0.05) / (lo + 0.05);
}

export function wcagLevel(ratio: number): WcagLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA large';
  return 'Fail';
}

export interface ContrastInfo {
  white: { ratio: number; level: WcagLevel };
  black: { ratio: number; level: WcagLevel };
  /** Whichever of white/black reads better on this color. */
  best: 'white' | 'black';
  bestRatio: number;
  /** CSS color for text placed on top of this color. */
  ink: '#ffffff' | '#000000';
}

export function getContrast(color: Color): ContrastInfo {
  const w = contrastRatio(color, WHITE);
  const k = contrastRatio(color, BLACK);
  const best = w >= k ? 'white' : 'black';
  return {
    white: { ratio: w, level: wcagLevel(w) },
    black: { ratio: k, level: wcagLevel(k) },
    best,
    bestRatio: Math.max(w, k),
    ink: best === 'white' ? '#ffffff' : '#000000',
  };
}

/* ---------- shades ---------- */

const mix = (from: number, to: number, p: number) => from + (to - from) * p;

/** Lighter-to-darker scale; the original color sits at `baseIndex`. */
export function makeShades(color: Color): {
  colors: Color[];
  baseIndex: number;
} {
  const steps = [0.8, 0.6, 0.4, 0.2, 0, -0.2, -0.4, -0.6];
  const colors = steps.map((p) => {
    if (p === 0) return color;
    const target = p > 0 ? 255 : 0;
    const amount = Math.abs(p);
    return makeColor(
      mix(color.r, target, amount),
      mix(color.g, target, amount),
      mix(color.b, target, amount)
    );
  });
  return { colors, baseIndex: steps.indexOf(0) };
}
