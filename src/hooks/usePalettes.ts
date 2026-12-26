import { useCallback } from 'react';
import type { Color } from '../types/color';
import type { Palette } from '../types/palette';
import { PALETTES_KEY } from '../lib/constants';
import {
  addColorToPalette,
  copyPalette,
  createPalette,
  normalizeName,
  parsePalettes,
  type AddStatus,
} from '../lib/palette';
import { useLocalStorage } from './useLocalStorage';

export function usePalettes() {
  const [palettes, setPalettes] = useLocalStorage<Palette[]>(
    PALETTES_KEY,
    [],
    parsePalettes
  );

  const addPalette = useCallback(
    (name: string, colors: Color[]) => {
      const palette = createPalette(name, colors);
      setPalettes((list) => [palette, ...list]);
      return palette;
    },
    [setPalettes]
  );

  /** Changes a saved palette. An empty name keeps the old one. */
  const updatePalette = useCallback(
    (id: string, changes: { name?: string; colors?: Color[] }) =>
      setPalettes((list) =>
        list.map((p) =>
          p.id === id
            ? {
                ...p,
                name: normalizeName(changes.name ?? '') || p.name,
                colors: changes.colors ?? p.colors,
              }
            : p
        )
      ),
    [setPalettes]
  );

  const removePalette = useCallback(
    (id: string) => setPalettes((list) => list.filter((p) => p.id !== id)),
    [setPalettes]
  );

  const duplicatePalette = (id: string): Palette | null => {
    const original = palettes.find((p) => p.id === id);
    if (!original) return null;
    const copy = copyPalette(
      original,
      palettes.map((p) => p.name)
    );
    setPalettes((list) => [copy, ...list]);
    return copy;
  };

  const addColorTo = (id: string, color: Color): AddStatus | 'missing' => {
    const palette = palettes.find((p) => p.id === id);
    if (!palette) return 'missing';
    const { palette: next, status } = addColorToPalette(palette, color);
    if (status === 'ok') updatePalette(id, { colors: next.colors });
    return status;
  };

  return {
    palettes,
    addPalette,
    updatePalette,
    removePalette,
    duplicatePalette,
    addColorTo,
  };
}

export type PaletteLibrary = ReturnType<typeof usePalettes>;
