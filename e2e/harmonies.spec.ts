import { expect, test } from '@playwright/test';
import { searchLabel } from './helpers';

test.describe('harmonies', () => {
  test('shows a harmony and saves it as a palette', async ({ page }) => {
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
    await expect(
      page.getByText('Triadic of #FF0000', { exact: true })
    ).toBeVisible();
    await expect(page.getByText('3 colors')).toBeVisible();

    await page
      .getByRole('button', { name: 'Delete Triadic of #FF0000' })
      .click();
    await expect(page.getByText('No saved palettes yet')).toBeVisible();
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
