import type { Color } from '../types/color';
import type { Palette } from '../types/palette';
import type { PaletteEditorState } from '../hooks/usePaletteEditor';
import type { PaletteActions } from '../hooks/usePaletteActions';
import type { ExportSource } from '../lib/codeExport';
import { PaletteEditor } from '../components/PaletteEditor';
import { SavedPaletteCard } from '../components/SavedPaletteCard';

interface Props {
  editor: PaletteEditorState;
  actions: PaletteActions;
  currentColor: Color;
  palettes: Palette[];
  onExport: (source: ExportSource) => void;
}

export function PalettesPage({
  editor,
  actions,
  currentColor,
  palettes,
  onExport,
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
        editingPalette={actions.editingPalette}
        defaultName={actions.defaultName}
        onSave={actions.save}
        onSaveAsNew={actions.saveAsNew}
        onStartNew={editor.startNew}
        onShare={() => actions.share(editor.name, editor.colors)}
        onExportCode={() =>
          onExport({
            kind: 'palette',
            title: `${editor.name.trim() || 'Editor palette'} · ${editor.colors.length} colors`,
            defaultName: editor.name.trim() || 'palette',
            colors: editor.colors,
          })
        }
      />

      <section className="mt-11" aria-labelledby="saved-title">
        <h3
          id="saved-title"
          className="mb-4 font-display text-xl font-semibold tracking-tight md:text-2xl"
        >
          Saved palettes
          {palettes.length > 0 && (
            <em className="ml-2 text-lg font-medium not-italic text-muted">
              {palettes.length}
            </em>
          )}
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
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {palettes.map((palette) => (
              <SavedPaletteCard
                key={palette.id}
                palette={palette}
                isOpen={palette.id === actions.editingPalette?.id}
                onOpen={() => actions.openInEditor(palette.id)}
                onRename={(name) => actions.rename(palette.id, name)}
                onDuplicate={() => actions.duplicate(palette.id)}
                onDelete={() => actions.remove(palette.id)}
                onShare={() => actions.share(palette.name, palette.colors)}
              />
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
