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

test.describe('more color formats', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('shows more formats in a section that starts closed', async ({
    page,
  }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#ff0000');

    // Closed by default, so the extra rows are not visible yet.
    await expect(page.getByText('oklch(62.80% 0.2577 29.23)')).toBeHidden();

    await page.getByText('More formats').click();
    await expect(page.getByText('oklch(62.80% 0.2577 29.23)')).toBeVisible();
    await expect(page.getByText('hsb(0, 100%, 100%)')).toBeVisible();
    await expect(page.getByText('cmyk(0%, 100%, 100%, 0%)')).toBeVisible();
    // Pure red has an exact CSS name.
    await expect(page.getByText('red', { exact: true })).toBeVisible();
  });

  test('copies one of the extra formats', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#ff0000');
    await page.getByText('More formats').click();

    await page.getByRole('button', { name: 'Copy OKLCH' }).click();
    await expect(page.getByText('OKLCH copied')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'oklch(62.80% 0.2577 29.23)'
    );
  });

  test('only shows a name for colors that have one', async ({ page }) => {
    await page.goto('./');
    await page.getByText('More formats').click();

    await page.getByLabel(searchLabel).fill('rebeccapurple');
    await expect(page.getByLabel('Current color #663399')).toBeVisible();
    await expect(
      page.getByText('rebeccapurple', { exact: true })
    ).toBeVisible();

    await page.getByLabel(searchLabel).fill('#5b3df5');
    await expect(page.getByLabel('Current color #5B3DF5')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy Name' })).toBeHidden();
  });

  test('accepts the new formats in the search box', async ({ page }) => {
    await page.goto('./');
    const search = page.getByLabel(searchLabel);

    await search.fill('tomato');
    await expect(page.getByLabel('Current color #FF6347')).toBeVisible();

    await search.fill('hsb(120, 100%, 100%)');
    await expect(page.getByLabel('Current color #00FF00')).toBeVisible();

    await search.fill('cmyk(100%, 100%, 0%, 0%)');
    await expect(page.getByLabel('Current color #0000FF')).toBeVisible();

    await search.fill('oklch(100% 0 0)');
    await expect(page.getByLabel('Current color #FFFFFF')).toBeVisible();

    await search.fill('oklch(nonsense)');
    await expect(page.getByText("That isn't a valid color")).toBeVisible();
  });
});

test.describe('color names', () => {
  test('shows the CSS name for a color that has one', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#663399');
    await expect(page.getByTitle('CSS color name', { exact: true })).toHaveText(
      'Rebecca purple'
    );
  });

  test('shows the closest name for any other color', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#663398');
    await expect(
      page.getByTitle('Closest CSS color name', { exact: true })
    ).toHaveText('Rebecca purple');
  });
});
