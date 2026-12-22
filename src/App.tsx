import Header from './components/Header';
import Footer from './components/Footer';
import { ColorStage } from './components/ColorStage';
import type { Color } from './types/color';
import { getContrast, isColor, normalizeColor } from './lib/color';
import { useToast } from './hooks/useToast';
import { type CSSProperties, useCallback, useEffect, useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  DEFAULT_COLOR,
  FAVORITES_KEY,
  HISTORY_KEY,
  HISTORY_SETTLE_MS,
  MAX_HISTORY,
} from './lib/constants';
import { FinderPanel } from './components/FinderPanel';
import { RecentList } from './components/RecentList';
import { FavoritesGrid } from './components/FavoritesGrid';
import { downloadJson, downloadCsv } from './lib/export';
import { useTheme } from './hooks/useTheme';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useHashRoute } from './hooks/useHashRoute';
import { usePalettes } from './hooks/usePalettes';
import { Tabs } from './components/Tab';
import { PalettesPage } from './pages/PalettesPage';
import { HarmonySection } from './components/HarmonySection';
import { navigateTo } from './lib/route';
import { usePaletteEditor } from './hooks/usePaletteEditor';

/** Keeps only valid colors from storage  */
const parseColorList = (raw: unknown): Color[] | null =>
  Array.isArray(raw) ? raw.filter(isColor).map(normalizeColor) : null;

function App() {
  const toast = useToast();
  const { theme, setTheme } = useTheme();
  const { canInstall, install } = useInstallPrompt();

  const route = useHashRoute();
  const { palettes, addPalette, removePalette } = usePalettes();

  const editor = usePaletteEditor();

  const [history, setHistory] = useLocalStorage<Color[]>(
    HISTORY_KEY,
    [],
    parseColorList
  );

  const [favorites, setFavorites] = useLocalStorage<Color[]>(
    FAVORITES_KEY,
    [],
    parseColorList
  );

  const [current, setCurrent] = useState<Color>(
    () => history[0] ?? DEFAULT_COLOR
  );

  // A color the user chose that hasn't been added to Recent yet.
  const [pending, setPending] = useState<Color | null>(null);

  const addToHistory = useCallback(
    (c: Color) =>
      setHistory((h) =>
        [c, ...h.filter((x) => x.hex !== c.hex)].slice(0, MAX_HISTORY)
      ),
    [setHistory]
  );

  // Only add to Recent once the color has stayed selected for a moment, so
  // dragging the picker doesn't flood the list with every in-between color.
  useEffect(() => {
    if (!pending) return;
    const id = setTimeout(() => {
      addToHistory(pending);
      setPending(null);
    }, HISTORY_SETTLE_MS);
    return () => clearTimeout(id);
  }, [pending, addToHistory]);

  const choose = useCallback((c: Color) => {
    setCurrent(c);
    setPending(c);
  }, []);

  const commitNow = useCallback(() => {
    addToHistory(current);
    setPending(null);
  }, [addToHistory, current]);

  const isFavorite = favorites.some((f) => f.hex === current.hex);

  const saveFavorite = () => {
    if (isFavorite) {
      toast(
        `${current.hex.toUpperCase()} is already in your favorites`,
        'info'
      );
      return;
    }
    setFavorites((f) => [...f, current]);
    toast('Saved to favorites', 'success');
  };

  const removeFavorite = (c: Color) => {
    setFavorites((f) => f.filter((x) => x.hex !== c.hex));
    toast(`Removed ${c.hex.toUpperCase()}`, 'info');
  };

  const openHarmonyInEditor = (name: string, colors: Color[]) => {
    editor.load(colors);
    toast(`Opened "${name}" in the editor`, 'success');
    navigateTo('palettes');
  };

  const savePalette = (colors: Color[]) => {
    const palette = addPalette(`Palette ${palettes.length + 1}`, colors);
    toast(`Saved "${palette.name}"`, 'success');
  };

  const rootStyle = {
    '--cur': current.hex,
    '--cur-ink': getContrast(current).ink,
  } as CSSProperties;

  return (
    <div style={rootStyle} className="min-h-screen">
      <div className="mx-auto max-w-310 px-4.5 md:px-8">
        <Header
          theme={theme}
          onThemeChange={setTheme}
          canInstall={canInstall}
          onInstall={install}
        >
          <Tabs active={route} />
        </Header>
        <main>
          {route === 'explore' ? (
            <>
              <div className="mt-2 grid gap-4 md:gap-6 lg:grid-cols-[7fr_5fr]">
                <ColorStage color={current} onSelectShade={choose} />
                <FinderPanel
                  color={current}
                  isFavorite={isFavorite}
                  onChange={choose}
                  onCommit={commitNow}
                  onSave={saveFavorite}
                />
              </div>

              <HarmonySection
                color={current}
                onUseAsPalette={openHarmonyInEditor}
              />

              <RecentList
                colors={history}
                currentHex={current.hex}
                onSelect={setCurrent}
                onClear={() => {
                  setHistory([]);
                  setPending(null);
                  toast('History cleared', 'info');
                }}
              />

              <FavoritesGrid
                colors={favorites}
                onSelect={setCurrent}
                onRemove={removeFavorite}
                onClearAll={() => {
                  setFavorites([]);
                  toast('All favorites removed', 'info');
                }}
                onExportJson={() => {
                  downloadJson(favorites);
                  toast('Downloaded favorites.json', 'success');
                }}
                onExportCsv={() => {
                  downloadCsv(favorites);
                  toast('Downloaded favorites.csv', 'success');
                }}
              />
            </>
          ) : (
            <PalettesPage
              editor={editor}
              currentColor={current}
              palettes={palettes}
              onSave={savePalette}
              onRemove={removePalette}
            />
          )}
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default App;
