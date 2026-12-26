import { useMemo } from 'react';
import { Link2, Save, SquarePen } from 'lucide-react';
import { formatHex, getContrast } from '../lib/color';
import { decodeShare } from '../lib/share';
import { useHash } from '../hooks/useHashRoute';
import type { PaletteActions } from '../hooks/usePaletteActions';
import type { Palette } from '../types/palette';
import { findSavedMatch } from '../lib/palette';

const button =
  'inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 font-medium transition-colors hover:bg-soft';

/** Shows a palette that was opened from a shared link. Nothing is saved until you choose. */
export function SharedPalettePage({
  actions,
  palettes,
}: {
  actions: PaletteActions;
  palettes: Palette[];
}) {
  const hash = useHash();
  const shared = useMemo(() => decodeShare(hash), [hash]);
  // "Saved" means saved in this browser: look for the same colors here.
  const saved = shared ? findSavedMatch(palettes, shared.colors) : undefined;

  if (!shared) {
    return (
      <section aria-labelledby="shared-title" className="mt-2">
        <h2
          id="shared-title"
          className="font-display text-3xl font-bold tracking-tight"
        >
          This link doesn&apos;t work
        </h2>
        <p className="mt-2 max-w-xl text-muted">
          It doesn&apos;t contain a palette that ColorCraft can read. A link
          needs at least two colors, for example{' '}
          <code className="rounded bg-soft px-1.5 py-0.5 text-sm text-ink">
            #/p/5b3df5-14b8a6
          </code>
          .
        </p>
        <a
          href="#/palettes"
          className="mt-6 inline-flex h-10 items-center rounded-xl bg-cur px-4 font-medium text-cur-ink transition-[filter] hover:brightness-110"
        >
          Go to my palettes
        </a>
      </section>
    );
  }

  return (
    <section aria-labelledby="shared-title" className="mt-2">
      <h2
        id="shared-title"
        className="font-display text-3xl font-bold tracking-tight"
      >
        Shared palette
      </h2>
      <p className="mt-1 text-muted">
        {saved
          ? `You already have this palette saved as “${saved.name}”.`
          : "This palette came from a link. It isn't saved in this browser yet."}
      </p>

      <h3 className="mt-8 mb-4 font-display text-xl font-semibold tracking-tight md:text-2xl">
        {shared.name}
      </h3>

      <ul
        aria-label="Shared colors"
        className="flex flex-col overflow-hidden rounded-2xl ring-1 ring-black/10 md:h-56 md:flex-row"
      >
        {shared.colors.map((color) => (
          <li key={color.hex} className="flex min-h-16 flex-1">
            <button
              onClick={() => actions.copyColor(color)}
              aria-label={`Copy ${formatHex(color)}`}
              style={{ background: color.hex, color: getContrast(color).ink }}
              className="flex flex-1 items-center p-3 text-left font-display text-lg font-semibold tabular-nums tracking-tight transition-[flex-grow] duration-150 hover:flex-[1.12] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white md:items-end md:p-4 md:text-xl"
            >
              {formatHex(color)}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {saved ? (
          <button
            onClick={() => actions.openSaved(saved.id)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-cur px-4 font-medium text-cur-ink transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cur"
          >
            <SquarePen size={18} /> Open saved palette
          </button>
        ) : (
          <>
            <button
              onClick={() => actions.saveShared(shared)}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-cur px-4 font-medium text-cur-ink transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cur"
            >
              <Save size={18} /> Save to my palettes
            </button>
            <button
              onClick={() => actions.openShared(shared)}
              className={button}
            >
              <SquarePen size={18} /> Open in editor
            </button>
          </>
        )}
        <button
          onClick={() => actions.share(shared.name, shared.colors)}
          className={button}
        >
          <Link2 size={18} /> Copy link
        </button>
      </div>
    </section>
  );
}
