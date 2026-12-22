import { expect, test } from '@playwright/test';

test.describe('navigation', () => {
  test('switches tabs, works with Back, and survives a reload', async ({
    page,
  }) => {
    await page.goto('./');
    const explore = page.getByRole('link', { name: 'Explore' });
    const palettes = page.getByRole('link', { name: 'Palettes' });
    const exploreHeading = page.getByRole('heading', { name: 'Find a color' });
    const palettesHeading = page.getByRole('heading', {
      name: 'Palettes',
      exact: true,
    });

    await expect(explore).toHaveAttribute('aria-current', 'page');
    await expect(exploreHeading).toBeVisible();

    await palettes.click();
    await expect(page).toHaveURL(/#\/palettes$/);
    await expect(palettes).toHaveAttribute('aria-current', 'page');
    await expect(palettesHeading).toBeVisible();
    await expect(exploreHeading).toBeHidden();

    await page.reload();
    await expect(palettesHeading).toBeVisible();

    await page.goBack();
    await expect(exploreHeading).toBeVisible();
  });
});
