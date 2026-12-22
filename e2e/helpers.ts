import { readFile } from 'node:fs/promises';
import type { Download } from '@playwright/test';

export const basePath = process.env.BASE_PATH ?? '/colorcraft-palette-tool/';
export const searchLabel = 'Search by HEX, RGB or HSL';

export async function readDownload(download: Download): Promise<string> {
  return readFile(await download.path(), 'utf8');
}
