import type { Color } from '../types/color';

/**
 * Conversions between sRGB and three other ways to describe a color.
 * They work on plain numbers and keep full precision. Rounding happens only
 * when a color is shown as text, so converting there and back loses nothing.
 */

export type Rgb = [r: number, g: number, b: number];

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

/* ---------- OKLCH ---------- */

export interface Oklch {
  /** Lightness, 0 (black) to 1 (white) */
  l: number;
  /** Chroma, how colorful it is: 0 (gray) to about 0.37 */
  c: number;
  /** Hue angle in degrees, 0 to 360 */
  h: number;
}

const toLinear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

const fromLinear = (v: number) => {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return c * 255;
};

// Matrices from Bjorn Ottosson, who designed OKLab (bottosson.github.io/posts/oklab).
export function rgbToOklch(r: number, g: number, b: number): Oklch {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);

  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb
  );

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const chroma = Math.hypot(A, B);
  // Grays have no hue. Tiny leftovers from rounding would give a random angle.
  const hue =
    chroma < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return { l: L, c: chroma, h: hue };
}

/** Colors outside what a screen can show are squeezed into range (clamped). */
export function oklchToRgb(l: number, c: number, h: number): Rgb {
  const hue = (h * Math.PI) / 180;
  const A = c * Math.cos(hue);
  const B = c * Math.sin(hue);

  const l_ = l + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = l - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = l - 0.0894841775 * A - 1.291485548 * B;

  const lc = l_ ** 3;
  const mc = m_ ** 3;
  const sc = s_ ** 3;

  return [
    clamp(
      fromLinear(4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc),
      0,
      255
    ),
    clamp(
      fromLinear(-1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc),
      0,
      255
    ),
    clamp(
      fromLinear(-0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc),
      0,
      255
    ),
  ];
}

/* ---------- HSB (also called HSV) ---------- */

export interface Hsb {
  /** Hue in degrees, 0 to 360 */
  h: number;
  /** Saturation, 0 to 100 */
  s: number;
  /** Brightness, 0 to 100 */
  b: number;
}

export function rgbToHsb(r: number, g: number, b: number): Hsb {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  return { h, s: max === 0 ? 0 : (d / max) * 100, b: max * 100 };
}

export function hsbToRgb(h: number, s: number, b: number): Rgb {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 100) / 100;
  const val = clamp(b, 0, 100) / 100;
  const channel = (n: number) => {
    const k = (n + hue / 60) % 6;
    return (val - val * sat * Math.max(0, Math.min(k, 4 - k, 1))) * 255;
  };
  return [channel(5), channel(3), channel(1)];
}

/* ---------- CMYK ---------- */

export interface Cmyk {
  /** Each value is 0 to 100 */
  c: number;
  m: number;
  y: number;
  k: number;
}

/**
 * The simple screen-to-print formula. Real printers use color profiles, so
 * treat these numbers as a starting point, not as a print-ready color.
 */
export function rgbToCmyk(r: number, g: number, b: number): Cmyk {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: ((1 - rn - k) / (1 - k)) * 100,
    m: ((1 - gn - k) / (1 - k)) * 100,
    y: ((1 - bn - k) / (1 - k)) * 100,
    k: k * 100,
  };
}

export function cmykToRgb(c: number, m: number, y: number, k: number): Rgb {
  const key = 1 - clamp(k, 0, 100) / 100;
  const channel = (v: number) => 255 * (1 - clamp(v, 0, 100) / 100) * key;
  return [channel(c), channel(m), channel(y)];
}

/* ---------- Text shown to the user ---------- */

// 2, 4 and 2 decimals: with fewer, very saturated colors drift by several
// steps when the text is pasted back in. With these, the error is at most 1.
export function formatOklch({ r, g, b }: Color): string {
  const { l, c, h } = rgbToOklch(r, g, b);
  return `oklch(${(l * 100).toFixed(2)}% ${c.toFixed(4)} ${h.toFixed(2)})`;
}

export function formatHsb({ r, g, b }: Color): string {
  const { h, s, b: v } = rgbToHsb(r, g, b);
  // Rounding can turn 359.7 into 360, which is the same as 0.
  return `hsb(${Math.round(h) % 360}, ${Math.round(s)}%, ${Math.round(v)}%)`;
}

export function formatCmyk({ r, g, b }: Color): string {
  const { c, m, y, k } = rgbToCmyk(r, g, b);
  return `cmyk(${Math.round(c)}%, ${Math.round(m)}%, ${Math.round(y)}%, ${Math.round(k)}%)`;
}
