import type { Color } from '../types/color';
import { formatHsl, formatRgb } from './color';
import { formatOklch } from './colorFormats';

export type ExportFormat = 'css' | 'tailwind' | 'scss' | 'json';
/** How each color is written inside CSS, Tailwind and SCSS code. */
export type ValueFormat = 'hex' | 'rgb' | 'hsl' | 'oklch';

export interface FormatInfo {
  id: ExportFormat;
  label: string;
  extension: string;
  mime: string;
}

export const EXPORT_FORMATS: FormatInfo[] = [
  { id: 'css', label: 'CSS variables', extension: 'css', mime: 'text/css' },
  { id: 'tailwind', label: 'Tailwind 4', extension: 'css', mime: 'text/css' },
  { id: 'scss', label: 'SCSS', extension: 'scss', mime: 'text/x-scss' },
  {
    id: 'json',
    label: 'Design tokens',
    extension: 'json',
    mime: 'application/json',
  },
];

export const VALUE_FORMATS: { id: ValueFormat; label: string }[] = [
  { id: 'hex', label: 'HEX' },
  { id: 'rgb', label: 'RGB' },
  { id: 'hsl', label: 'HSL' },
  { id: 'oklch', label: 'OKLCH' },
];

/** What is being exported, and what to call it by default. */
export interface ExportSource {
  kind: 'color' | 'palette' | 'favorites';
  /** Shown at the top of the dialog, like "Brand v2 · 5 colors" */
  title: string;
  /** The name suggested for the variables, like "brand" */
  defaultName: string;
  colors: Color[];
}

/**
 * One color with a name. `group` is the shared part ("brand") and `key` tells
 * the colors in a group apart ("1", "2", ... or later "50", "100", ...).
 * A color on its own has no key.
 */
export interface ExportToken {
  group: string;
  key?: string;
  color: Color;
}

/**
 * Turns any text into a name that works in CSS, Sass and Tailwind:
 * lower case letters, digits and single dashes, and never starting with a digit.
 */
export function slugify(text: string, fallback = 'color'): string {
  const slug = text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '') // drop accents: "Café" -> "Cafe"
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) return fallback;
  return /^[0-9]/.test(slug) ? `${fallback}-${slug}` : slug;
}

/** Names a list of colors "brand-1", "brand-2", ... or one color "brand". */
export function tokensFor(
  group: string,
  colors: Color[],
  options: { indexed: boolean } = { indexed: true }
): ExportToken[] {
  return colors.map((color, i) => ({
    group,
    key: options.indexed ? String(i + 1) : undefined,
    color,
  }));
}

export const tokenName = ({ group, key }: ExportToken) =>
  key === undefined ? group : `${group}-${key}`;

export function formatValue(color: Color, format: ValueFormat): string {
  switch (format) {
    case 'hex':
      return color.hex;
    case 'rgb':
      return formatRgb(color);
    case 'hsl':
      return formatHsl(color);
    case 'oklch':
      return formatOklch(color);
  }
}

const round4 = (n: number) => Math.round(n * 10000) / 10000;

/** A color in the standard Design Tokens format (version 2025.10). */
function toDesignToken({ r, g, b, hex }: Color) {
  return {
    $type: 'color',
    $value: {
      colorSpace: 'srgb',
      components: [r, g, b].map((v) => round4(v / 255)),
      hex,
    },
  };
}

function toJson(tokens: ExportToken[]): string {
  const root: Record<string, unknown> = {};
  for (const token of tokens) {
    const entry = toDesignToken(token.color);
    if (token.key === undefined) {
      root[token.group] = entry;
    } else {
      const group = (root[token.group] ??= {}) as Record<string, unknown>;
      group[token.key] = entry;
    }
  }
  const json = JSON.stringify(root, null, 2).replace(
    // Keep the three numbers of a color on one line.
    /\[\s+([\d.,\s]+?)\s+\]/g,
    (_, numbers: string) => `[${numbers.split(/,\s+/).join(', ')}]`
  );
  return json + '\n';
}

/** The code for a set of colors, ready to paste into a project. */
export function generateCode(
  tokens: ExportToken[],
  format: ExportFormat,
  valueFormat: ValueFormat = 'hex'
): string {
  if (format === 'json') return toJson(tokens);

  const line = (token: ExportToken, prefix: string, separator: string) =>
    `${prefix}${tokenName(token)}${separator}${formatValue(token.color, valueFormat)};`;

  switch (format) {
    case 'css':
      return `:root {\n${tokens.map((t) => `  ${line(t, '--', ': ')}`).join('\n')}\n}\n`;
    case 'tailwind':
      return `@theme {\n${tokens.map((t) => `  ${line(t, '--color-', ': ')}`).join('\n')}\n}\n`;
    case 'scss':
      return tokens.map((t) => line(t, '$', ': ')).join('\n') + '\n';
  }
}

/** A sensible file name, like "brand.css" or "brand.tokens.json". */
export function exportFilename(group: string, format: ExportFormat): string {
  switch (format) {
    case 'css':
      return `${group}.css`;
    case 'tailwind':
      return `${group}-theme.css`;
    case 'scss':
      return `${group}.scss`;
    case 'json':
      return `${group}.tokens.json`;
  }
}
