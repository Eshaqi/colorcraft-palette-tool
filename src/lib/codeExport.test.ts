import { compile } from 'tailwindcss';
import { describe, expect, it } from 'vitest';
import { hexToColor } from './color';
import {
  EXPORT_FORMATS,
  exportFilename,
  formatValue,
  generateCode,
  slugify,
  tokenName,
  tokensFor,
} from './codeExport';

const colors = ['#5b3df5', '#14b8a6', '#f2b51d'].map((h) => hexToColor(h)!);
const palette = tokensFor('brand', colors);
const single = tokensFor('brand', [colors[0]], { indexed: false });

describe('slugify', () => {
  it('makes names that work in CSS, Sass and Tailwind', () => {
    expect(slugify('Brand v2')).toBe('brand-v2');
    expect(slugify('  My   Palette!! ')).toBe('my-palette');
    expect(slugify('A&B / C')).toBe('a-b-c');
  });

  it('drops accents', () => {
    expect(slugify('Café Crème')).toBe('cafe-creme');
  });

  it('never starts with a digit and never comes out empty', () => {
    expect(slugify('3 colors')).toBe('color-3-colors');
    expect(slugify('2024', 'palette')).toBe('palette-2024');
    expect(slugify('', 'palette')).toBe('palette');
    expect(slugify('日本語', 'palette')).toBe('palette');
  });
});

describe('tokens', () => {
  it('numbers the colors of a palette from 1', () => {
    expect(palette.map(tokenName)).toEqual(['brand-1', 'brand-2', 'brand-3']);
  });

  it('gives a single color no number', () => {
    expect(single.map(tokenName)).toEqual(['brand']);
  });
});

describe('formatValue', () => {
  it('writes the same color in each format', () => {
    expect(formatValue(colors[0], 'hex')).toBe('#5b3df5');
    expect(formatValue(colors[0], 'rgb')).toBe('rgb(91, 61, 245)');
    expect(formatValue(colors[0], 'hsl')).toBe('hsl(250, 90%, 60%)');
    expect(formatValue(colors[0], 'oklch')).toBe('oklch(52.25% 0.2549 280.33)');
  });
});

describe('generateCode', () => {
  it('CSS variables', () => {
    expect(generateCode(palette, 'css')).toBe(
      `:root {
  --brand-1: #5b3df5;
  --brand-2: #14b8a6;
  --brand-3: #f2b51d;
}
`
    );
  });

  it('Tailwind 4 theme', () => {
    expect(generateCode(palette, 'tailwind')).toBe(
      `@theme {
  --color-brand-1: #5b3df5;
  --color-brand-2: #14b8a6;
  --color-brand-3: #f2b51d;
}
`
    );
  });

  it('SCSS variables', () => {
    expect(generateCode(palette, 'scss')).toBe(
      `$brand-1: #5b3df5;
$brand-2: #14b8a6;
$brand-3: #f2b51d;
`
    );
  });

  it('design tokens (version 2025.10)', () => {
    expect(generateCode(palette, 'json')).toBe(
      `{
  "brand": {
    "1": {
      "$type": "color",
      "$value": {
        "colorSpace": "srgb",
        "components": [0.3569, 0.2392, 0.9608],
        "hex": "#5b3df5"
      }
    },
    "2": {
      "$type": "color",
      "$value": {
        "colorSpace": "srgb",
        "components": [0.0784, 0.7216, 0.651],
        "hex": "#14b8a6"
      }
    },
    "3": {
      "$type": "color",
      "$value": {
        "colorSpace": "srgb",
        "components": [0.949, 0.7098, 0.1137],
        "hex": "#f2b51d"
      }
    }
  }
}
`
    );
  });

  it('a single color has no number', () => {
    expect(generateCode(single, 'css')).toBe(
      ':root {\n  --brand: #5b3df5;\n}\n'
    );
    expect(generateCode(single, 'tailwind')).toBe(
      '@theme {\n  --color-brand: #5b3df5;\n}\n'
    );
    expect(generateCode(single, 'scss')).toBe('$brand: #5b3df5;\n');
    expect(JSON.parse(generateCode(single, 'json')).brand.$type).toBe('color');
  });

  it('writes the colors in the chosen format (not for design tokens)', () => {
    expect(generateCode(single, 'css', 'rgb')).toContain(
      '--brand: rgb(91, 61, 245);'
    );
    expect(generateCode(single, 'tailwind', 'oklch')).toContain(
      '--color-brand: oklch(52.25% 0.2549 280.33);'
    );
    expect(generateCode(single, 'scss', 'hsl')).toBe(
      '$brand: hsl(250, 90%, 60%);\n'
    );
    expect(generateCode(single, 'json', 'rgb')).toBe(
      generateCode(single, 'json', 'hex')
    );
  });
});

describe('design tokens', () => {
  it('components convert back to the same color', () => {
    const tokens = JSON.parse(generateCode(palette, 'json')).brand;
    colors.forEach((color, i) => {
      const [r, g, b] = tokens[String(i + 1)].$value.components.map(
        (v: number) => Math.round(v * 255)
      );
      expect({ r, g, b }).toEqual({ r: color.r, g: color.g, b: color.b });
    });
  });
});

describe('Tailwind output works in Tailwind 4', () => {
  it('creates the classes you would expect', async () => {
    const css = `${generateCode(palette, 'tailwind')}\n@tailwind utilities;`;
    const built = (await compile(css)).build([
      'bg-brand-1',
      'text-brand-2',
      'border-brand-3',
      'bg-brand-9',
    ]);

    expect(built).toContain('.bg-brand-1');
    expect(built).toContain('background-color: var(--color-brand-1)');
    expect(built).toContain('.text-brand-2');
    expect(built).toContain('.border-brand-3');
    expect(built).toContain('--color-brand-1: #5b3df5');
    // A number that was not exported must not exist.
    expect(built).not.toContain('.bg-brand-9');
  });

  it('works with other value formats too', async () => {
    const css = `${generateCode(single, 'tailwind', 'oklch')}\n@tailwind utilities;`;
    const built = (await compile(css)).build(['bg-brand']);
    expect(built).toContain('.bg-brand');
    expect(built).toContain('oklch(52.25% 0.2549 280.33)');
  });
});

describe('exportFilename', () => {
  it('chooses a useful name for each format', () => {
    expect(exportFilename('brand', 'css')).toBe('brand.css');
    expect(exportFilename('brand', 'tailwind')).toBe('brand-theme.css');
    expect(exportFilename('brand', 'scss')).toBe('brand.scss');
    expect(exportFilename('brand', 'json')).toBe('brand.tokens.json');
  });

  it('has a file type for every format', () => {
    for (const format of EXPORT_FORMATS) {
      expect(format.extension).toMatch(/^[a-z]+$/);
      expect(format.mime).toContain('/');
    }
  });
});
