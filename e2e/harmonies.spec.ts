import { expect, test } from '@playwright/test';
import { readPaletteHexes, searchLabel } from './helpers';

test.describe('harmonies', () => {
  test('opens a harmony in the editor, then saves it', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#ff0000');

    await page.getByRole('button', { name: 'Triadic', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Copy #FF0000' })
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Copy #00FF00' })
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Copy #0000FF' })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Use as palette' }).click();
    await expect(page).toHaveURL(/#\/palettes$/);
    expect(await readPaletteHexes(page)).toEqual([
      '#FF0000',
      '#00FF00',
      '#0000FF',
    ]);

    // The harmony's name is suggested as the palette name.
    await expect(page.getByLabel('Palette name')).toHaveValue(
      'Triadic of #FF0000'
    );
    await page.getByRole('button', { name: 'Save palette' }).click();
    await expect(
      page.getByText('Triadic of #FF0000', { exact: true })
    ).toBeVisible();
    await expect(page.getByText('3 colors')).toBeVisible();

    await page
      .getByRole('button', { name: 'Delete Triadic of #FF0000' })
      .click();
    await expect(page.getByText('No saved palettes yet')).toBeVisible();
  });

  test('can undo opening a harmony in the editor', async ({ page }) => {
    await page.goto('./#/palettes');
    const original = await readPaletteHexes(page);

    await page.getByRole('link', { name: 'Explore' }).click();
    await page.getByLabel(searchLabel).fill('#ff0000');
    await page.getByRole('button', { name: 'Use as palette' }).click();
    expect(await readPaletteHexes(page)).toHaveLength(2);

    await page.getByRole('button', { name: 'Undo' }).click();
    expect(await readPaletteHexes(page)).toEqual(original);
  });

  test('explains when a gray has no harmony', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#777777');
    await expect(page.getByText('This color has no hue')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Use as palette' })
    ).toBeDisabled();
  });
});
