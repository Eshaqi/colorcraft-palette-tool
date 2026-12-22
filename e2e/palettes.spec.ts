import { expect, test } from '@playwright/test';

test('shows saved palettes and ignores broken entries', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'color-palettes',
      JSON.stringify([
        {
          id: 'a',
          name: 'Brand',
          createdAt: 1,
          colors: [
            { hex: '#5b3df5', r: 91, g: 61, b: 245 },
            { hex: '#14b8a6', r: 20, g: 184, b: 166 },
          ],
        },
        { nope: true },
      ])
    );
  });

  await page.goto('./#/palettes');
  await expect(page.getByText('Brand')).toBeVisible();
  await expect(page.getByText('2 colors')).toBeVisible();
  await expect(page.getByText('No saved palettes yet')).toBeHidden();
});
