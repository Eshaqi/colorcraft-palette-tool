import { readFile } from 'node:fs/promises';
import type { Download, Page } from '@playwright/test';

export const basePath = process.env.BASE_PATH ?? '/colorcraft-palette-tool/';
export const searchLabel = 'Search by color code or name';

export async function readDownload(download: Download): Promise<string> {
  return readFile(await download.path(), 'utf8');
}

/** The hex codes of the editor's colors, in order (like #5B3DF5). */
export async function readPaletteHexes(page: Page): Promise<string[]> {
  const list = page.getByRole('list', { name: 'Palette colors' });
  await list.waitFor();
  const texts = await list.getByRole('listitem').allInnerTexts();
  return texts.map((text) => text.match(/#[0-9A-F]{6}/)![0]);
}
