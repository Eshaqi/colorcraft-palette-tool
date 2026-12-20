import Header from './components/Header';
import Footer from './components/Footer';
import { ColorStage } from './components/ColorStage';
import type { Color } from './types/color';
import { getContrast, isColor, normalizeColor } from './lib/color';
import { useToast } from './hooks/useToast';
import { CSSProperties, useCallback, useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  DEFAULT_COLOR,
  FAVORITES_KEY,
  HISTORY_KEY,
  MAX_HISTORY,
} from './lib/constant';
import { FinderPanel } from './components/FinderPanel';

/** Keeps only valid colors from storage (also repairs data from the old app). */
const parseColorList = (raw: unknown): Color[] | null =>
  Array.isArray(raw) ? raw.filter(isColor).map(normalizeColor) : null;

function App() {
  const toast = useToast();
  // const { theme, setTheme } = useTheme();
  // const { canInstall, install } = useInstallPrompt();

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

  const choose = useCallback((c: Color) => {
    setCurrent(c);
    setPending(c);
  }, []);

  const rootStyle = {
    '--cur': current.hex,
    '--cur-ink': getContrast(current).ink,
  } as CSSProperties;

  return (
    <div style={rootStyle} className="min-h-screen">
      <div className="mx-auto max-w-[1240px] px-[18px] md:px-8">
        <Header />
        <main>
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
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default App;
