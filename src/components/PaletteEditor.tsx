import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Code,
  Copy,
  Link2,
  Lock,
  Plus,
  Redo2,
  RefreshCw,
  Save,
  Undo2,
  Unlock,
  X,
} from 'lucide-react';
import type { Color } from '../types/color';
import { formatHex, getContrast, parseColor } from '../lib/color';
import { MAX_EDITOR_COLORS, MIN_EDITOR_COLORS } from '../lib/paletteEditor';
import { useClipboard } from '../hooks/useClipboard';
import { useEditorShortcuts } from '../hooks/useEditorShortcuts';
import type { PaletteEditorState } from '../hooks/usePaletteEditor';
import { useToast } from '../hooks/useToast';
import type { Palette } from '../types/palette';
import { MAX_PALETTE_NAME } from '../lib/palette';

interface Props {
  editor: PaletteEditorState;
  /** The color currently open on the Explore tab. */
  currentColor: Color;
  /** The saved palette that is open in the editor, if any. */
  editingPalette: Palette | undefined;
  /** Name suggested when the name field is empty, like "Palette 3". */
  defaultName: string;
  onSave: () => void;
  onSaveAsNew: () => void;
  onStartNew: () => void;
  onShare: () => void;
  onExportCode: () => void;
}

const iconButton =
  'grid size-9 place-items-center rounded-lg transition-colors hover:bg-[color-mix(in_srgb,currentColor_16%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current disabled:pointer-events-none disabled:opacity-30';

const toolbarButton =
  'inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 font-medium transition-colors hover:bg-soft disabled:pointer-events-none disabled:opacity-40';

export function PaletteEditor({
  editor,
  currentColor,
  editingPalette,
  defaultName,
  onSave,
  onSaveAsNew,
  onStartNew,
  onShare,
  onExportCode,
}: Props) {
  const toast = useToast();
  const { copy } = useClipboard();
  const [text, setText] = useState('');

  const { swatches } = editor;
  const full = swatches.length >= MAX_EDITOR_COLORS;

  const regenerate = () => {
    if (!editor.regenerate()) toast('Unlock a color to regenerate', 'info');
  };

  useEditorShortcuts({
    regenerate,
    undo: editor.undo,
    redo: editor.redo,
  });

  const addColor = (color: Color) => {
    const status = editor.add(color);
    if (status === 'duplicate') {
      toast(`${formatHex(color)} is already in this palette`, 'info');
    } else if (status === 'full') {
      toast(`A palette can hold up to ${MAX_EDITOR_COLORS} colors`, 'info');
    }
    return status === 'ok';
  };

  const handleAddByCode = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    const color = parseColor(text);
    if (!color) {
      toast("That isn't a valid color", 'error');
      return;
    }
    if (addColor(color)) setText('');
  };

  const handleCopy = async (color: Color) => {
    const ok = await copy(color.hex, formatHex(color));
    toast(
      ok ? `${formatHex(color)} copied` : "Couldn't copy that color",
      ok ? 'success' : 'error'
    );
  };

  return (
    <section id="editor" aria-labelledby="editor-title" className="mt-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3
          id="editor-title"
          className="font-display text-xl font-semibold tracking-tight md:text-2xl"
        >
          Editor
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={regenerate} className={toolbarButton}>
            <RefreshCw size={18} /> Regenerate
            <kbd className="hidden rounded-md bg-soft px-1.5 py-0.5 font-sans text-xs text-muted md:inline">
              Space
            </kbd>
          </button>
          <button
            onClick={editor.undo}
            disabled={!editor.canUndo}
            aria-label="Undo"
            className={`${toolbarButton} px-3`}
          >
            <Undo2 size={18} />
          </button>
          <button
            onClick={editor.redo}
            disabled={!editor.canRedo}
            aria-label="Redo"
            className={`${toolbarButton} px-3`}
          >
            <Redo2 size={18} />
          </button>
          <button onClick={onShare} className="toolbarButton">
            <Link2 size={18} /> Copy link
          </button>
          <button
            onClick={onExportCode}
            aria-label="Export palette as code"
            className={toolbarButton}
          >
            <Code size={18} /> Code
          </button>
        </div>
      </div>

      <ul
        aria-label="Palette colors"
        className="flex flex-col overflow-hidden rounded-2xl ring-1 ring-black/10 md:h-72 md:flex-row"
      >
        {swatches.map(({ color, locked }, index) => {
          const hex = formatHex(color);
          return (
            <li
              key={color.hex}
              style={{ background: color.hex, color: getContrast(color).ink }}
              className="flex min-h-16 flex-1 items-center justify-between gap-2 px-3 py-2 md:flex-col md:justify-end md:px-2 md:pt-3 md:pb-4"
            >
              <span className="font-display text-lg font-semibold tabular-nums tracking-tight md:order-last md:mt-2 md:text-xl">
                {hex}
              </span>

              <div className="flex items-center gap-0.5 md:flex-col">
                <button
                  onClick={() => editor.move(color.hex, -1)}
                  disabled={index === 0}
                  aria-label={`Move ${hex} earlier`}
                  className={`${iconButton} max-md:rotate-90`}
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  onClick={() => editor.move(color.hex, 1)}
                  disabled={index === swatches.length - 1}
                  aria-label={`Move ${hex} later`}
                  className={`${iconButton} max-md:rotate-90`}
                >
                  <ArrowRight size={18} />
                </button>
                <button
                  onClick={() => editor.toggleLock(color.hex)}
                  aria-pressed={locked}
                  aria-label={`Lock ${hex}`}
                  className={iconButton}
                >
                  {locked ? <Lock size={18} /> : <Unlock size={18} />}
                </button>
                <button
                  onClick={() => handleCopy(color)}
                  aria-label={`Copy ${hex}`}
                  className={iconButton}
                >
                  <Copy size={18} />
                </button>
                <button
                  onClick={() => editor.remove(color.hex)}
                  disabled={swatches.length <= MIN_EDITOR_COLORS}
                  aria-label={`Remove ${hex}`}
                  className={iconButton}
                >
                  <X size={18} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-sm text-muted">
        Lock a color to keep it, then regenerate to replace the rest.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <form onSubmit={handleAddByCode} className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Add a color by code"
            placeholder="#14B8A6 or rgb(...)"
            spellCheck={false}
            autoComplete="off"
            disabled={full}
            className="h-10 w-44 rounded-xl border border-line bg-surface px-3 outline-none placeholder:text-muted focus:border-cur disabled:opacity-40 md:w-56"
          />
          <button type="submit" disabled={full} className={toolbarButton}>
            <Plus size={18} /> Add
          </button>
        </form>

        <button
          onClick={() => addColor(currentColor)}
          disabled={full}
          className={toolbarButton}
        >
          <span
            aria-hidden
            className="size-4 rounded-full border border-black/15"
            style={{ background: currentColor.hex }}
          />
          Add current color
        </button>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-4">
        <label
          htmlFor="palette-name"
          className="mb-2 block text-sm font-medium"
        >
          Palette name
        </label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSave();
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            id="palette-name"
            value={editor.name}
            onChange={(e) => editor.setName(e.target.value)}
            maxLength={MAX_PALETTE_NAME}
            placeholder={editingPalette?.name ?? defaultName}
            autoComplete="off"
            className="h-10 min-w-0 flex-1 basis-48 rounded-xl border border-line bg-bg px-3 outline-none placeholder:text-muted focus:border-cur"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-cur px-4 font-medium text-cur-ink transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cur"
          >
            <Save size={18} />
            {editingPalette ? 'Update palette' : 'Save palette'}
          </button>
          {editingPalette && (
            <>
              <button
                type="button"
                onClick={onSaveAsNew}
                className={toolbarButton}
              >
                Save as new
              </button>
              <button
                type="button"
                onClick={onStartNew}
                className={toolbarButton}
              >
                New palette
              </button>
            </>
          )}
        </form>
        {editingPalette && (
          <p className="mt-2 text-sm text-muted">
            Editing “{editingPalette.name}”. Update replaces it with the colors
            above.
          </p>
        )}
      </div>
    </section>
  );
}
