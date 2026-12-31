import { useEffect, useState } from 'react';
import { Code, Download, X } from 'lucide-react';
import type { Color } from '../types/color';
import type { Palette } from '../types/palette';
import { formatHex, formatRgb } from '../lib/color';
import { EDITOR_TARGET, getAddStatus } from '../lib/palette';

interface Props {
  colors: Color[];
  onSelect: (c: Color) => void;
  onRemove: (c: Color) => void;
  onClearAll: () => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  palettes: Palette[];
  onAddToPalette: (color: Color, target: string) => void;
  onExportCode: () => void;
}

export function FavoritesGrid({
  colors,
  onSelect,
  onRemove,
  onClearAll,
  onExportJson,
  onExportCsv,
  palettes,
  onAddToPalette,
  onExportCode,
}: Props) {
  // Two-step "Remove all" so a stray click can't wipe everything.
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!confirming) return;
    const id = setTimeout(() => setConfirming(false), 3000);
    return () => clearTimeout(id);
  }, [confirming]);

  const empty = colors.length === 0;
  const exportBtn =
    'flex h-[38px] items-center gap-2 px-4 font-medium transition-colors hover:bg-soft disabled:pointer-events-none disabled:opacity-40';

  return (
    <section className="mt-11" aria-labelledby="fav-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3
          id="fav-title"
          className="font-display text-xl font-semibold tracking-tight md:text-2xl"
        >
          Favorites
          {!empty && (
            <em className="ml-2 text-lg font-medium not-italic text-muted">
              {colors.length}
            </em>
          )}
        </h3>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex overflow-hidden rounded-xl border border-line bg-surface">
            <button
              className={exportBtn}
              onClick={onExportJson}
              disabled={empty}
              aria-label="Download favorites as JSON"
            >
              <Download size={18} /> JSON
            </button>
            <button
              className={`${exportBtn} border-l border-line`}
              onClick={onExportCsv}
              disabled={empty}
              aria-label="Download favorites as CSV"
            >
              <Download size={18} /> CSV
            </button>
            <button
              className={`${exportBtn} border-l border-line`}
              onClick={onExportCode}
              disabled={empty}
              aria-label="Export favorites as code"
            >
              <Code size={18} /> Code
            </button>
          </div>
          <button
            disabled={empty}
            onClick={() =>
              confirming
                ? (setConfirming(false), onClearAll())
                : setConfirming(true)
            }
            className={`ml-1.5 font-medium transition-colors disabled:pointer-events-none disabled:opacity-40 ${
              confirming
                ? 'text-red-600 dark:text-red-400'
                : 'text-muted hover:text-ink'
            }`}
          >
            {confirming ? 'Click again to remove all' : 'Remove all'}
          </button>
        </div>
      </div>

      {empty ? (
        <div className="flex flex-col items-center gap-1 rounded-[18px] border-[1.5px] border-dashed border-line px-5 py-12 text-center">
          <p className="font-medium">No favorites yet</p>
          <p className="text-muted">
            Pick a color above and choose “Save to favorites”. It will appear
            here.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-6">
          {colors.map((c) => (
            <li
              key={c.hex}
              className="group relative rounded-[18px] border border-line bg-surface p-2 pb-3.5"
            >
              <button
                onClick={() => onSelect(c)}
                className="block w-full text-left"
                aria-label={`Show ${c.hex.toUpperCase()}`}
              >
                <span
                  className="block h-24 rounded-xl md:h-32"
                  style={{ background: c.hex }}
                />
                <span className="mx-2 mt-3 block font-display text-[17px] font-semibold tabular-nums tracking-tight">
                  {c.hex.toUpperCase()}
                </span>
                <span className="mx-2 block text-[12.5px] text-muted">
                  {formatRgb(c)}
                </span>
              </button>
              <select
                value=""
                onChange={(e) => onAddToPalette(c, e.target.value)}
                aria-label={`Add ${formatHex(c)} to a palette`}
                className="mx-2 mt-2.5 h-8 w-[calc(100%-1rem)] rounded-lg border border-line bg-bg px-2 text-xs text-muted outline-none focus:border-cur"
              >
                <option value="" disabled>
                  Add to palette…
                </option>
                <option value={EDITOR_TARGET}>Editor palette</option>
                {palettes.map((p) => {
                  const status = getAddStatus(p.colors, c);
                  return (
                    <option key={p.id} value={p.id} disabled={status !== 'ok'}>
                      {p.name}
                      {status === 'duplicate' && ' (already added)'}
                      {status === 'full' && ' (full)'}
                    </option>
                  );
                })}
              </select>
              <button
                onClick={() => onRemove(c)}
                aria-label={`Remove ${c.hex.toUpperCase()} from favorites`}
                className="absolute right-3.5 top-3.5 grid size-7.5 place-items-center rounded-[9px] bg-white/90 text-[#222] opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
              >
                <X size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
