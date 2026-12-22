import { expect, test } from '@playwright/test';
import { readDownload, searchLabel } from './helpers';

test.describe('core flows', () => {
  test('shows a clear message for an invalid color', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('rgb(300,0,0)');
    await expect(page.getByText("That isn't a valid color")).toBeVisible();
  });

  test('saves a favorite and keeps it after a reload', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#14b8a6');
    await page.getByRole('button', { name: 'Save to favorites' }).click();

    const favorites = page.getByRole('region', { name: 'Favorites' });
    await expect(
      favorites.getByRole('button', { name: 'Show #14B8A6' })
    ).toBeVisible();

    await page.reload();
    await expect(
      favorites.getByRole('button', { name: 'Show #14B8A6' })
    ).toBeVisible();
  });

  test('exports favorites as CSV and JSON', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('rgb(52, 152, 219)');
    await page.getByRole('button', { name: 'Save to favorites' }).click();

    const csvDownload = page.waitForEvent('download');
    await page
      .getByRole('button', { name: 'Download favorites as CSV' })
      .click();
    const csv = await csvDownload;
    expect(csv.suggestedFilename()).toBe('favorites.csv');
    expect(await readDownload(csv)).toBe('Hex,R,G,B\n#3498db,52,152,219');

    const jsonDownload = page.waitForEvent('download');
    await page
      .getByRole('button', { name: 'Download favorites as JSON' })
      .click();
    const json = await jsonDownload;
    expect(json.suggestedFilename()).toBe('favorites.json');
    expect(JSON.parse(await readDownload(json))).toEqual([
      { hex: '#3498db', r: 52, g: 152, b: 219 },
    ]);
  });
});
