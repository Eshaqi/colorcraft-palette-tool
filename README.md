# ColorCraft (React + TypeScript)

Search, convert and save colors. Rebuilt from the original vanilla JS version.

**Stack:** Vite, React 19, TypeScript, Tailwind CSS 4, lucide-react, vite-plugin-pwa, Vitest

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests: parsing, conversion, contrast, export
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build locally
```

## Structure

```
src/
  components/   Header, ColorStage, FinderPanel, RecentList, FavoritesGrid, Toast
  hooks/        useLocalStorage, useDebounce, useTheme, useClipboard, useInstallPrompt
  lib/          color.ts (parse, convert, WCAG contrast, shades), colorName.ts, export.ts, constants.ts
  types/        color.ts
  App.tsx       state: current color, Recent, Favorites
  index.css     Tailwind + theme tokens (light/dark)
```

## Compatible with the old app

Same localStorage keys and data shape (`color-search-history`, `color-favorites`, `theme`)
and the same JSON / CSV export formats, so people who used the old version keep their colors.

## Deploy (Vercel)

Framework preset: Vite. Build command `npm run build`, output directory `dist`.
