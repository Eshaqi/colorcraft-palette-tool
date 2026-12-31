import { expect, test } from '@playwright/test';
import { readDownload, readPaletteHexes, searchLabel } from './helpers';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test.describe('export code', () => {
  test('exports one color in four formats and several value styles', async ({
    page,
  }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#5b3df5');
    const opener = page.getByRole('button', { name: 'Export color as code' });
    await opener.click();

    const dialog = page.getByRole('dialog', { name: 'Export code' });
    const preview = dialog.getByLabel('Code preview');
    await expect(dialog).toBeVisible();

    // CSS variables is the default.
    await expect(preview).toContainText('--brand: #5b3df5;');

    await dialog.getByRole('button', { name: 'Tailwind 4' }).click();
    await expect(preview).toContainText('@theme {');
    await expect(preview).toContainText('--color-brand: #5b3df5;');
    await expect(dialog.getByText('bg-brand')).toBeVisible();

    await dialog.getByLabel('Color values').selectOption('oklch');
    await expect(preview).toContainText(
      '--color-brand: oklch(52.25% 0.2549 280.33);'
    );

    await dialog.getByRole('button', { name: 'SCSS' }).click();
    await expect(preview).toContainText('$brand: oklch(52.25% 0.2549 280.33);');

    // Design tokens always use their own standard color format.
    await dialog.getByRole('button', { name: 'Design tokens' }).click();
    await expect(dialog.getByLabel('Color values')).toBeHidden();
    await expect(preview).toContainText('"$type": "color"');
    await expect(preview).toContainText('"colorSpace": "srgb"');

    // The name field changes every variable.
    await dialog.getByLabel('Name').fill('Sun set!');
    await dialog.getByRole('button', { name: 'CSS variables' }).click();
    await expect(preview).toContainText('--sun-set: oklch(');
  });

  test('copies exactly what the preview shows', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#14b8a6');
    await page.getByRole('button', { name: 'Export color as code' }).click();

    const dialog = page.getByRole('dialog', { name: 'Export code' });
    await dialog.getByRole('button', { name: 'Copy code' }).click();
    await expect(page.getByText('Code copied')).toBeVisible();

    const shown = await dialog.getByLabel('Code preview').innerText();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    const normalizeLineEndings = (text: string) => text.replace(/\r\n/g, '\n');
    expect(normalizeLineEndings(copied).trim()).toBe(
      normalizeLineEndings(shown).trim()
    );
    expect(normalizeLineEndings(copied)).toBe(
      ':root {\n  --brand: #14b8a6;\n}\n'
    );
  });

  test('closes with Escape and gives focus back to the button', async ({
    page,
  }) => {
    await page.goto('./');
    const opener = page.getByRole('button', { name: 'Export color as code' });
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'Export code' });
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('closes with the Close button and by clicking outside', async ({
    page,
  }) => {
    await page.goto('./');
    const opener = page.getByRole('button', { name: 'Export color as code' });
    const dialog = page.getByRole('dialog', { name: 'Export code' });

    await opener.click();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();

    await opener.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(4, 4); // the dark area around the window
    await expect(dialog).toBeHidden();
  });

  test('exports the editor palette with numbered names', async ({ page }) => {
    await page.goto('./#/palettes');
    await page.getByLabel('Palette name').fill('Brand v2');
    const hexes = (await readPaletteHexes(page)).map((h) => h.toLowerCase());

    await page.getByRole('button', { name: 'Export palette as code' }).click();
    const dialog = page.getByRole('dialog', { name: 'Export code' });
    const preview = dialog.getByLabel('Code preview');

    for (const [i, hex] of hexes.entries()) {
      await expect(preview).toContainText(`--brand-v2-${i + 1}: ${hex};`);
    }

    await dialog.getByRole('button', { name: 'SCSS' }).click();
    await expect(preview).toContainText(`$brand-v2-1: ${hexes[0]};`);
  });

  test('exports favorites and downloads a file', async ({ page }) => {
    await page.goto('./');
    const search = page.getByLabel(searchLabel);
    for (const color of ['#14b8a6', '#f2b51d']) {
      await search.fill(color);
      await page.getByRole('button', { name: 'Save to favorites' }).click();
    }

    await page
      .getByRole('button', { name: 'Export favorites as code' })
      .click();
    const dialog = page.getByRole('dialog', { name: 'Export code' });
    const preview = dialog.getByLabel('Code preview');
    await expect(preview).toContainText('--favorite-1: #14b8a6;');
    await expect(preview).toContainText('--favorite-2: #f2b51d;');

    await dialog.getByRole('button', { name: 'Design tokens' }).click();
    const downloadPromise = page.waitForEvent('download');
    await dialog.getByRole('button', { name: 'Download' }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe('favorite.tokens.json');
    const file = JSON.parse(await readDownload(download));
    expect(file.favorite['1'].$value.hex).toBe('#14b8a6');
    expect(file.favorite['2'].$type).toBe('color');
  });

  test('has no code button to click when there are no favorites', async ({
    page,
  }) => {
    await page.goto('./');
    await expect(
      page.getByRole('button', { name: 'Export favorites as code' })
    ).toBeDisabled();
  });
});
