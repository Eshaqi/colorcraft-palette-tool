import { Trash2 } from 'lucide-react';
import type { Color } from '../types/color';
import type { Palette } from '../types/palette';
import type { PaletteEditorState } from '../hooks/usePaletteEditor';
import { PaletteEditor } from '../components/PaletteEditor';

interface Props {
  editor: PaletteEditorState;
  currentColor: Color;
  palettes: Palette[];
  onSave: (colors: Color[]) => void;
  onRemove: (id: string) => void;
}

export function PalettesPage({
  editor,
  currentColor,
  palettes,
  onSave,
  onRemove,
}: Props) {
  return (
    <section aria-labelledby="palettes-title" className="mt-2">
      <h2
        id="palettes-title"
        className="font-display text-3xl font-bold tracking-tight"
      >
        Palettes
      </h2>
      <p className="mt-1 text-muted">Build, save and share sets of colors.</p>

      <PaletteEditor
        editor={editor}
        currentColor={currentColor}
        onSave={onSave}
      />

      <section className="mt-11" aria-labelledby="saved-title">
        <h3
          id="saved-title"
          className="mb-4 font-display text-xl font-semibold tracking-tight md:text-2xl"
        >
          Saved palettes
        </h3>

        {palettes.length === 0 ? (
          <div className="flex flex-col items-center gap-1 rounded-[18px] border-[1.5px] border-dashed border-line px-5 py-12 text-center">
            <p className="font-medium">No saved palettes yet</p>
            <p className="text-muted">
              Build a palette above and choose “Save palette”. It will appear
              here.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {palettes.map((palette) => (
              <li
                key={palette.id}
                className="group relative rounded-[18px] border border-line bg-surface p-2 pb-3.5"
              >
                <div className="flex h-24 overflow-hidden rounded-xl">
                  {palette.colors.map((c, i) => (
                    <span
                      key={`${c.hex}-${i}`}
                      className="flex-1"
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>
                <p className="mx-2 mt-3 font-display text-[17px] font-semibold tracking-tight">
                  {palette.name}
                </p>
                <p className="mx-2 text-[12.5px] text-muted">
                  {palette.colors.length} colors
                </p>
                <button
                  onClick={() => onRemove(palette.id)}
                  aria-label={`Delete ${palette.name}`}
                  className="absolute top-3.5 right-3.5 grid size-7.5 place-items-center rounded-[9px] bg-white/90 text-[#222] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
