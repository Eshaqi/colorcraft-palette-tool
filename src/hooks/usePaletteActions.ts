import type { Color } from '../types/color';
import { formatHex } from '../lib/color';
import {
  EDITOR_TARGET,
  MAX_PALETTE_COLORS,
  chooseNewName,
  nextDefaultName,
  normalizeName,
} from '../lib/palette';
import { navigateTo } from '../lib/route';
import type { PaletteEditorState } from './usePaletteEditor';
import type { PaletteLibrary } from './usePalettes';
import { useToast } from './useToast';

/**
 * Everything you can do with palettes, in one place: it connects the saved
 * palettes, the editor, the toasts and navigation.
 */
export function usePaletteActions(
  editor: PaletteEditorState,
  library: PaletteLibrary
) {
  const toast = useToast();
  const { palettes } = library;

  const names = palettes.map((p) => p.name);
  const defaultName = nextDefaultName(names);
  // The saved palette that is open in the editor. Undefined if it was deleted.
  const editingPalette = palettes.find((p) => p.id === editor.editingId);

  const createFromEditor = () => {
    const name = chooseNewName(editor.name, names);
    const palette = library.addPalette(name, editor.colors);
    editor.markSaved(palette.id, palette.name);
    toast(`Saved "${palette.name}"`, 'success');
  };

  /** Update the open palette, or save a new one if none is open. */
  const save = () => {
    if (!editingPalette) {
      createFromEditor();
      return;
    }
    const name = normalizeName(editor.name) || editingPalette.name;
    library.updatePalette(editingPalette.id, { name, colors: editor.colors });
    editor.setName(name);
    toast(`Updated "${name}"`, 'success');
  };

  const saveAsNew = createFromEditor;

  const openInEditor = (id: string) => {
    const palette = palettes.find((p) => p.id === id);
    if (!palette) return;
    editor.load(palette.colors, { id: palette.id, name: palette.name });
    toast(`Opened "${palette.name}" in the editor`, 'success');
    document.getElementById('editor')?.scrollIntoView();
  };

  /** Colors from a harmony on the Explore tab. */
  const openHarmony = (name: string, colors: Color[]) => {
    editor.load(colors, { name });
    toast(`Opened "${name}" in the editor`, 'success');
    navigateTo('palettes');
  };

  const rename = (id: string, name: string) => {
    const clean = normalizeName(name);
    if (!clean) return;
    library.updatePalette(id, { name: clean });
    if (editor.editingId === id) editor.setName(clean);
    toast(`Renamed to "${clean}"`, 'success');
  };

  const duplicate = (id: string) => {
    const copy = library.duplicatePalette(id);
    if (copy) toast(`Created "${copy.name}"`, 'success');
  };

  const remove = (id: string) => {
    const palette = palettes.find((p) => p.id === id);
    if (!palette) return;
    library.removePalette(id);
    toast(`Deleted "${palette.name}"`, 'info');
  };

  /** Add a color (for example a favorite) to the editor or to a saved palette. */
  const addColor = (color: Color, target: string) => {
    const hex = formatHex(color);
    // A palette that is open in the editor is changed through the editor,
    // otherwise pressing "Update" would erase the color again.
    const inEditor = target === EDITOR_TARGET || target === editor.editingId;
    const saved = palettes.find((p) => p.id === target);

    if (!inEditor && !saved) return;
    const label = inEditor ? 'the editor palette' : `"${saved?.name}"`;
    const status = inEditor
      ? editor.add(color)
      : library.addColorTo(target, color);

    if (status === 'ok') toast(`Added ${hex} to ${label}`, 'success');
    else if (status === 'duplicate')
      toast(`${hex} is already in ${label}`, 'info');
    else if (status === 'full')
      toast(`${label} already has ${MAX_PALETTE_COLORS} colors`, 'info');
  };

  return {
    editingPalette,
    defaultName,
    save,
    saveAsNew,
    openInEditor,
    openHarmony,
    rename,
    duplicate,
    remove,
    addColor,
  };
}

export type PaletteActions = ReturnType<typeof usePaletteActions>;
