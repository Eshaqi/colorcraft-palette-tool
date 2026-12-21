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

## Deploy (GitHub Pages)

The site is deployed automatically by GitHub Actions every time code is pushed to `master`
(see `.github/workflows/deploy.yml`).

**One-time setup**

1. Push the project to GitHub.
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push or merge to `master`. The workflow runs tests, builds the app and publishes it.

**Where it lives**

```
https://eshaqi.github.io/colorcraft-palette-tool/
```

The workflow reads the repository name and passes it to the build as `BASE_PATH`,
so renaming the repo needs no code change.

**Test the Pages build locally**

```bash
# macOS / Linux / Git Bash
BASE_PATH=/<repo-name>/ npm run build && npm run preview

# Windows PowerShell
$env:BASE_PATH="/<repo-name>/"; npm run build; npm run preview
```

Open the URL that `preview` prints. It will include `/<repo-name>/`.
Clear the variable afterwards (`Remove-Item Env:BASE_PATH` in PowerShell), otherwise `npm run dev` will use the wrong path.

Node version: see `.nvmrc`.
