import { expect, test } from '@playwright/test';
import { readPaletteHexes } from './helpers';

// Reading the clipboard in a test needs permission.
test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const sampleLink = './#/p/5b3df5-14b8a6-f2b51d?name=Brand';

test.describe('share links', () => {
  test('a copied link opens the same palette in a private window', async ({
    page,
    browser,
  }) => {
    await page.goto('./#/palettes');
    await page.getByLabel('Palette name').fill('Brand v2');
    const hexes = await readPaletteHexes(page);

    await page.getByRole('button', { name: 'Copy link', exact: true }).click();
    await expect(page.getByText('Link copied')).toBeVisible();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toContain('#/p/');

    // A brand-new browser context has no saved data, like a private window.
    const privateWindow = await browser.newContext({ serviceWorkers: 'block' });
    const other = await privateWindow.newPage();
    await other.goto(link);

    await expect(
      other.getByRole('heading', { name: 'Shared palette', exact: true })
    ).toBeVisible();
    await expect(
      other.getByRole('heading', { name: 'Brand v2' })
    ).toBeVisible();
    const shown = await other
      .getByRole('list', { name: 'Shared colors' })
      .getByRole('listitem')
      .allInnerTexts();
    expect(shown.map((text) => text.trim())).toEqual(hexes);
    await privateWindow.close();
  });

  test('shows a shared palette as unsaved until you save it', async ({
    page,
  }) => {
    await page.goto(sampleLink);
    await expect(page.getByRole('heading', { name: 'Brand' })).toBeVisible();
    await expect(
      page.getByText("It isn't saved in this browser yet")
    ).toBeVisible();
    expect(
      await page.evaluate(() => localStorage.getItem('color-palettes'))
    ).toBeNull();

    await page.getByRole('button', { name: 'Save to my palettes' }).click();
    await expect(page).toHaveURL(/#\/palettes$/);
    await expect(page.getByText('Brand', { exact: true })).toBeVisible();
    await expect(page.getByText('3 colors')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Brand', { exact: true })).toBeVisible();
  });

  test('opens a shared palette in the editor', async ({ page }) => {
    await page.goto(sampleLink);
    await page.getByRole('button', { name: 'Open in editor' }).click();

    await expect(page).toHaveURL(/#\/palettes$/);
    expect(await readPaletteHexes(page)).toEqual([
      '#5B3DF5',
      '#14B8A6',
      '#F2B51D',
    ]);
    await expect(page.getByLabel('Palette name')).toHaveValue('Brand');
  });

  test('copies a link for a saved palette', async ({ page }) => {
    await page.goto('./#/palettes');
    await page.getByLabel('Palette name').fill('Sunset');
    await page.getByRole('button', { name: 'Save palette' }).click();
    const hexes = await readPaletteHexes(page);

    await page.getByRole('button', { name: 'Copy link to Sunset' }).click();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toContain('?name=Sunset');

    await page.goto(link);
    await expect(page.getByRole('heading', { name: 'Sunset' })).toBeVisible();
    const shown = await page
      .getByRole('list', { name: 'Shared colors' })
      .getByRole('listitem')
      .allInnerTexts();
    expect(shown.map((text) => text.trim())).toEqual(hexes);
  });

  test('notices a shared palette that is already saved in this browser', async ({
    page,
  }) => {
    await page.goto('./#/palettes');
    await page.getByLabel('Palette name').fill('Sunset');
    await page.getByRole('button', { name: 'Save palette' }).click();
    await page.getByRole('button', { name: 'Copy link to Sunset' }).click();
    const link = await page.evaluate(() => navigator.clipboard.readText());

    // Same browser, so the palette is already here.
    await page.goto(link);
    await expect(
      page.getByText('You already have this palette saved as “Sunset”')
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Save to my palettes' })
    ).toBeHidden();

    await page.getByRole('button', { name: 'Open saved palette' }).click();
    await expect(page).toHaveURL(/#\/palettes$/);
    await expect(page.getByLabel('Palette name')).toHaveValue('Sunset');
    await expect(
      page.getByRole('button', { name: 'Update palette' })
    ).toBeVisible();
    // Still just one saved palette: nothing was duplicated.
    await expect(
      page.getByRole('region', { name: 'Saved palettes' }).getByRole('listitem')
    ).toHaveCount(1);
  });

  test('explains a link that cannot be read', async ({ page }) => {
    await page.goto('./#/p/zzz');
    await expect(
      page.getByRole('heading', { name: "This link doesn't work" })
    ).toBeVisible();

    await page.getByRole('link', { name: 'Go to my palettes' }).click();
    await expect(page).toHaveURL(/#\/palettes$/);
  });

  test('keeps the good colors of a damaged link and shows names as plain text', async ({
    page,
  }) => {
    await page.goto(
      './#/p/5b3df5-nothex-14b8a6-5B3DF5?name=%3Cb%3Ebold%3C%2Fb%3E'
    );
    await expect(page.getByText('<b>bold</b>')).toBeVisible();
    await expect(
      page.getByRole('list', { name: 'Shared colors' }).getByRole('listitem')
    ).toHaveCount(2);
    // The name is text, never markup.
    await expect(page.locator('main b')).toHaveCount(0);
  });
});
