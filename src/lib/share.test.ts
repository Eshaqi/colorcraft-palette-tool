import { describe, expect, it } from 'vitest';
import { hexToColor } from './color';
import {
  buildShareUrl,
  decodeShare,
  DEFAULT_SHARED_NAME,
  encodeShare,
  MAX_SHARE_LENGTH,
} from './share';
import { MAX_PALETTE_COLORS, MAX_PALETTE_NAME } from './palette';

const colors = (...hexes: string[]) => hexes.map((h) => hexToColor(h)!);
const violet = '#5b3df5';
const teal = '#14b8a6';
const gold = '#f2b51d';

describe('encodeShare', () => {
  it('writes the colors without # and the name in the query', () => {
    expect(encodeShare('Brand', colors(violet, teal, gold))).toBe(
      '#/p/5b3df5-14b8a6-f2b51d?name=Brand'
    );
  });

  it('leaves out an empty name', () => {
    expect(encodeShare('   ', colors(violet, teal))).toBe('#/p/5b3df5-14b8a6');
  });

  it('encodes special characters in the name', () => {
    const hash = encodeShare('A&B #1?', colors(violet, teal));
    // After the leading "#", the name must not contain a raw & or #,
    // and the only "?" is the one that starts the query.
    expect(hash.slice(1)).not.toMatch(/[&#]/);
    expect(hash.split('?')).toHaveLength(2);
    expect(decodeShare(hash)?.name).toBe('A&B #1?');
  });
});

describe('decodeShare: round trips', () => {
  it('gives back the same colors and name', () => {
    const hash = encodeShare('Brand v2', colors(violet, teal, gold));
    expect(decodeShare(hash)).toEqual({
      name: 'Brand v2',
      colors: colors(violet, teal, gold),
    });
  });

  it('keeps accents, emoji and other languages in names', () => {
    for (const name of ['Café ☕', 'پالت رنگ', '日本の色', 'Ünïcode']) {
      const hash = encodeShare(name, colors(violet, teal));
      expect(decodeShare(hash)?.name).toBe(name);
    }
  });

  it('survives many different palettes', () => {
    for (let i = 0; i < 200; i++) {
      const count = 2 + (i % (MAX_PALETTE_COLORS - 1));
      const palette = colors(
        ...Array.from({ length: count }, (_, k) => {
          const n = (i * 7919 + k * 104729 + 1) % 0xffffff;
          return `#${n.toString(16).padStart(6, '0')}`;
        })
      );
      const unique = palette.filter(
        (c, idx) => palette.findIndex((x) => x.hex === c.hex) === idx
      );
      if (unique.length < 2) continue;
      expect(decodeShare(encodeShare('x', unique))?.colors).toEqual(unique);
    }
  });

  it('uses a default name when none is given', () => {
    expect(decodeShare('#/p/5b3df5-14b8a6')?.name).toBe(DEFAULT_SHARED_NAME);
  });
});

describe('decodeShare: bad input', () => {
  it('rejects things that are not share links', () => {
    for (const hash of [
      '',
      '#',
      '#/',
      '#/palettes',
      '#/p',
      '#/p/',
      '#/pizza',
    ]) {
      expect(decodeShare(hash)).toBeNull();
    }
  });

  it('rejects links with fewer than two valid colors', () => {
    expect(decodeShare('#/p/5b3df5')).toBeNull();
    expect(decodeShare('#/p/zzzzzz-nothex')).toBeNull();
    expect(decodeShare('#/p/5b3df5-5b3df5')).toBeNull(); // same color twice
  });

  it('drops invalid and repeated colors but keeps the good ones', () => {
    const result = decodeShare('#/p/5b3df5-nothex-14b8a6-5B3DF5-fff-12345');
    expect(result?.colors).toEqual(colors(violet, teal));
  });

  it('accepts upper case and a trailing slash', () => {
    expect(decodeShare('#/p/5B3DF5-14B8A6/')?.colors).toEqual(
      colors(violet, teal)
    );
  });

  it('keeps at most 8 colors', () => {
    const hexes = Array.from(
      { length: 12 },
      (_, i) => `${(i + 1).toString(16).padStart(2, '0')}0000`
    );
    expect(decodeShare(`#/p/${hexes.join('-')}`)?.colors).toHaveLength(
      MAX_PALETTE_COLORS
    );
  });

  it('ignores links that are far too long', () => {
    const long = `#/p/5b3df5-14b8a6?name=${'a'.repeat(MAX_SHARE_LENGTH)}`;
    expect(decodeShare(long)).toBeNull();
  });

  it('cleans the name: control characters removed, length limited', () => {
    expect(decodeShare('#/p/5b3df5-14b8a6?name=Br%0Aand%09')?.name).toBe(
      'Brand'
    );
    const long = decodeShare(`#/p/5b3df5-14b8a6?name=${'x'.repeat(200)}`);
    expect(long?.name).toHaveLength(MAX_PALETTE_NAME);
  });

  it('does not throw on broken percent codes', () => {
    expect(() => decodeShare('#/p/5b3df5-14b8a6?name=%E0%A4%A')).not.toThrow();
    expect(decodeShare('#/p/5b3df5-14b8a6?name=%')?.colors).toHaveLength(2);
  });

  it('keeps HTML as plain text (the page shows it as text, never as markup)', () => {
    const result = decodeShare('#/p/5b3df5-14b8a6?name=%3Cb%3Ehi%3C%2Fb%3E');
    expect(result?.name).toBe('<b>hi</b>');
  });
});

describe('buildShareUrl', () => {
  it('adds the palette after the page address and replaces an old hash', () => {
    expect(
      buildShareUrl(
        'https://example.com/colorcraft/#/palettes',
        'Brand',
        colors(violet, teal)
      )
    ).toBe('https://example.com/colorcraft/#/p/5b3df5-14b8a6?name=Brand');
  });
});
