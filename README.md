# ColorCraft

Explore a color, build a palette and share it with a link. There is no account and no server: everything stays in your browser.

**Live demo:** https://eshaqi.github.io/colorcraft-palette-tool/

![ColorCraft on desktop](docs/screenshots/explore-light.png)

## What you can do

**Explore a color**

- Search by HEX, RGB or HSL, or pick a color visually
- Copy the HEX, RGB and HSL values with one click
- See how white and black text read on it (WCAG AA and AAA)
- Browse lighter and darker shades
- Try six harmonies: complementary, analogous, triadic, split complementary, tetradic and monochromatic
- Keep favorites and a recent history, and export favorites as JSON or CSV

**Build palettes**

- Generate a palette, lock the colors you like and regenerate the rest
- Add colors by code or from your favorites, reorder them, remove them
- Undo and redo every change
- Save palettes with names, then rename, duplicate, delete or reopen them
- Share a palette as a link

**Everywhere**

- Light and dark theme
- Works on phones and can be installed as an app (PWA)

## Screenshots

| Palette editor                                         | On a phone                                            |
| ------------------------------------------------------ | ----------------------------------------------------- |
| ![Palette editor](docs/screenshots/palettes-light.png) | ![Mobile](docs/screenshots/mobile-palettes-light.png) |

## Keyboard shortcuts

These work on the Palettes tab.

| Keys                                             | What it does                                                         |
| ------------------------------------------------ | -------------------------------------------------------------------- |
| `Space`                                          | Regenerate the colors that are not locked (when no button has focus) |
| `Ctrl` or `Cmd` + `Z`                            | Undo                                                                 |
| `Ctrl` or `Cmd` + `Shift` + `Z`, or `Ctrl` + `Y` | Redo                                                                 |

## Share links

A shared palette is a normal link with the palette inside it:

```
https://eshaqi.github.io/colorcraft-palette-tool/#/p/5b3df5-14b8a6-f2b51d?name=Brand
```

- The colors and the name are in the part after `#`. Browsers never send that part to a server.
- Opening a link saves nothing. You choose whether to save the palette.
- A link needs at least two valid colors. Invalid or repeated colors are ignored, and a palette holds up to 8 colors.
- Names are shown as plain text, so a link can't inject anything into the page.

## Your data

Everything is stored in your browser's `localStorage`. Clearing the site data removes it.

| Key                    | What it holds   |
| ---------------------- | --------------- |
| `color-favorites`      | Favorite colors |
| `color-search-history` | Recent colors   |
| `color-palettes`       | Saved palettes  |
| `theme`                | Light or dark   |

Favorites can be exported as JSON or CSV. Saved palettes cannot be exported yet.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit tests (Vitest)
npm run e2e          # browser tests (Playwright)
npm run lint         # ESLint
npm run format:check # Prettier
npm run build        # typecheck + production build into dist/
npm run preview      # serve the production build locally
```

**Stack:** Vite, React 19, TypeScript, Tailwind CSS 4, lucide-react, vite-plugin-pwa, Vitest, Playwright

## Structure

```
src/
  components/   Header, Tabs, ColorStage, FinderPanel, HarmonySection, RecentList,
                FavoritesGrid, PaletteEditor, SavedPaletteCard, Toast
  hooks/        usePalettes, usePaletteEditor, usePaletteActions, useEditorShortcuts,
                useHashRoute, useLocalStorage, useClipboard, useTheme, ...
  lib/          color, harmony, palette, paletteEditor, history, shortcuts, share,
                route, export, ... (plain functions, with tests next to them)
  pages/        PalettesPage, SharedPalettePage
  types/        color.ts, palette.ts
e2e/            browser tests, one file per feature
```
