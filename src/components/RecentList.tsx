import type { Color } from '../types/color';
import { Trash2 } from 'lucide-react';

interface Props {
  colors: Color[];
  currentHex: string;
  onSelect: (c: Color) => void;
  onClear: () => void;
}

export function RecentList({ colors, currentHex, onSelect, onClear }: Props) {
  return (
    <section className="mt-11" aria-labelledby="recent-list">
      <div className="mb-4 flex items-baseline justify-between">
        <h3
          id="recent-list"
          className="font-display text-xl font-semibold tracking-tight md:text-2xl"
        >
          Recent
          {colors.length > 0 && (
            <em className="ml-2 text-lg font-medium not-italic text-muted">
              {colors.length}
            </em>
          )}
        </h3>

        {colors.length > 0 && (
          <button
            onClick={onClear}
            className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-ink"
          >
            <Trash2 size={18} /> Clear history
          </button>
        )}
      </div>

      {colors.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line px-5 py-8 text-center text-muted">
          Colors you look at will show up here.
        </p>
      ) : (
        <ul className="grid grid-cols-5 gap-2.5 md:grid-cols-10 md:gap-3 max-md:[&>li:nth-child(n+6)]:hidden">
          {colors.map((c) => (
            <li key={c.hex}>
              <button
                onClick={() => onSelect(c)}
                className="group block w-full text-left"
                aria-label={`Show ${c.hex.toUpperCase()}`}
              >
                <span
                  className={`block h-14 rounded-xl border border-black/10 md:h-18 md:rounded-[14px] ${
                    c.hex === currentHex
                      ? 'outline-2 outline-offset-[3px] outline-ink'
                      : 'group-focus-visible:outline-2 group-focus-visible:outline-offset-[3px] group-focus-visible:outline-ink'
                  }`}
                  style={{ background: c.hex }}
                />
                <span className="mt-2 block text-xs tabular-nums text-muted">
                  {c.hex.toUpperCase()}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
