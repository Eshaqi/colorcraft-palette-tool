import { useCallback } from 'react';
import { PALETTES_KEY } from '../lib/constants';
import { createPalette, parsePalettes } from '../lib/palette';
import { Palette } from '../types/palette';
import { useLocalStorage } from './useLocalStorage';
import { Color } from '../types/color';

export function usePalletes() {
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

  return { palettes, addPalette };
}
