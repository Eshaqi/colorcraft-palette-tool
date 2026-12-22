import { useCallback, useState } from 'react';
import type { Color } from '../types/color';
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redo,
  undo,
  type History,
} from '../lib/history';
import {
  addColor,
  canAddColor,
  moveColor,
  regenerate,
  removeColor,
  toColors,
  toggleLock,
  toSwatches,
  type AddStatus,
  type Swatch,
} from '../lib/paletteEditor';

const START_COLORS = 5;

function createStart(): Swatch[] {
  // Five placeholder slots, all given fresh random colors.
  const blank = Array.from({ length: START_COLORS }, () => ({
    color: { hex: '#000000', r: 0, g: 0, b: 0 },
    locked: false,
  }));
  return regenerate(blank);
}

export function usePaletteEditor() {
  const [history, setHistory] = useState<History<Swatch[]>>(() =>
    createHistory(createStart())
  );
  const swatches = history.present;

  // For changes that are always the same result (no randomness).
  const update = useCallback(
    (change: (current: Swatch[]) => Swatch[]) =>
      setHistory((h) => pushHistory(h, change(h.present))),
    []
  );

  const add = (color: Color): AddStatus => {
    const status = canAddColor(swatches, color);
    if (status === 'ok') update((s) => addColor(s, color));
    return status;
  };

  // Randomness must not happen inside a state updater (React may run
  // updaters twice), so the new colors are made first and then stored.
  const regenerateColors = (): boolean => {
    if (swatches.every((s) => s.locked)) return false;
    const next = regenerate(swatches);
    setHistory((h) => pushHistory(h, next));
    return true;
  };

  const load = (colors: Color[]) => {
    const next = toSwatches(colors);
    setHistory((h) => pushHistory(h, next));
  };

  return {
    swatches,
    colors: toColors(swatches),
    canUndo: canUndo(history),
    canRedo: canRedo(history),
    add,
    remove: (hex: string) => update((s) => removeColor(s, hex)),
    toggleLock: (hex: string) => update((s) => toggleLock(s, hex)),
    move: (hex: string, direction: -1 | 1) =>
      update((s) => moveColor(s, hex, direction)),
    regenerate: regenerateColors,
    load,
    undo: () => setHistory(undo),
    redo: () => setHistory(redo),
  };
}

export type PaletteEditorState = ReturnType<typeof usePaletteEditor>;
