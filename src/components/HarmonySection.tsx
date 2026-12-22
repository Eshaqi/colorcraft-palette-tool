import { useState } from 'react';
import { Palette } from 'lucide-react';
import type { Color } from '../types/color';
import { formatHex, getContrast } from '../lib/color';
import { generateHarmony, HARMONIES, type HarmonyId } from '../lib/harmony';
import { useClipboard } from '../hooks/useClipboard';
import { useToast } from '../hooks/useToast';

interface Props {
  color: Color;
  onUseAsPalette: (name: string, colors: Color[]) => void;
}

export function HarmonySection({ color, onUseAsPalette }: Props) {
  const toast = useToast();
  const { copy } = useClipboard();
  const [harmonyId, setHarmonyId] = useState<HarmonyId>('complementary');

  const harmony = HARMONIES.find((h) => h.id === harmonyId) ?? HARMONIES[0];
  const colors = generateHarmony(color, harmony.id);
  const canUse = colors.length >= 2;

  const handleCopy = async (c: Color) => {
    const ok = await copy(c.hex, formatHex(c));
    toast(
      ok ? `${formatHex(c)} copied` : "Couldn't copy that color",
      ok ? 'success' : 'error'
    );
  };

  return (
    <section className="mt-11" aria-labelledby="harmony-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3
          id="harmony-title"
          className="font-display text-xl font-semibold tracking-tight md:text-2xl"
        >
          Harmonies
        </h3>
        <button
          onClick={() =>
            onUseAsPalette(`${harmony.label} of ${formatHex(color)}`, colors)
          }
          disabled={!canUse}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 font-medium transition-colors hover:bg-soft disabled:pointer-events-none disabled:opacity-40"
        >
          <Palette size={18} /> Use as palette
        </button>
      </div>

      <div
        role="group"
        aria-label="Harmony type"
        className="mb-4 flex flex-wrap gap-2"
      >
        {HARMONIES.map((h) => (
          <button
            key={h.id}
            onClick={() => setHarmonyId(h.id)}
            aria-pressed={h.id === harmony.id}
            className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${
              h.id === harmony.id
                ? 'bg-ink text-bg'
                : 'bg-soft text-muted hover:text-ink'
            }`}
          >
            {h.label}
          </button>
        ))}
      </div>

      <ul className="flex h-28 overflow-hidden rounded-2xl ring-1 ring-black/10 md:h-32">
        {colors.map((c) => (
          <li key={c.hex} className="flex flex-1">
            <button
              onClick={() => handleCopy(c)}
              aria-label={`Copy ${formatHex(c)}`}
              style={{ background: c.hex, color: getContrast(c).ink }}
              className="relative flex flex-1 items-end p-2.5 text-left text-xs font-medium tabular-nums transition-[flex-grow] duration-150 hover:flex-[1.15] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white md:text-sm"
            >
              {c.hex === color.hex && (
                <span
                  aria-hidden
                  className="absolute top-2.5 left-2.5 size-1.5 rounded-full bg-current"
                />
              )}
              {formatHex(c)}
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-sm text-muted">
        {canUse
          ? harmony.description
          : "This color has no hue, so this harmony can't add other colors. Try a more colorful base."}
      </p>
    </section>
  );
}
