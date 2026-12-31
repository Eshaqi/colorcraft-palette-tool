import { expect, test, type Page } from '@playwright/test';
import { searchLabel } from './helpers';

/** The page must never be wider than the screen (that would scroll sideways). */
async function expectNoSideScroll(page: Page) {
  const [visible, total] = await page.evaluate(() => [
    document.documentElement.clientWidth,
    document.documentElement.scrollWidth,
  ]);
  expect(total, 'the page is wider than the screen').toBeLessThanOrEqual(
    visible
  );
}

// Names are limited to 40 characters, so this is about as long as a name gets.
const longName = 'A rather long palette name for testing';

// 320 is a very small phone, 390 a common one, 1024 is where the layout
// switches to two columns.
for (const width of [320, 390, 1024]) {
  test.describe(`at ${width}px wide`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('Explore fits the screen', async ({ page }) => {
      await page.goto('./');
      const search = page.getByLabel(searchLabel);

      for (const color of ['#ff6347', '#5b3df5', '#14b8a6']) {
        await search.fill(color);
        await page.getByRole('button', { name: 'Save to favorites' }).click();
      }

      await page.getByText('More formats').click();

      // The longest value must wrap onto a second line, never be cut off.
      const longest = page.getByText(/^oklch\(/);
      const isCutOff = await longest.evaluate(
        (el) => el.scrollWidth > el.clientWidth
      );
      expect(isCutOff, 'the OKLCH value is cut off').toBe(false);

      await expectNoSideScroll(page);

      // The error message is the longest text in the panel.
      await search.fill('rgb(300,0,0)');
      await expect(page.getByText("That isn't a valid color")).toBeVisible();
      await expectNoSideScroll(page);
    });

    test('Palettes fits the screen', async ({ page }) => {
      await page.goto('./#/palettes');
      await page.getByLabel('Palette name').fill(longName);
      await page.getByRole('button', { name: 'Save palette' }).click();
      await page.getByRole('button', { name: 'Save as new' }).click();
      await page.getByLabel('Add a color by code').fill('#123456');
      await page.getByRole('button', { name: 'Add', exact: true }).click();
      await expectNoSideScroll(page);
    });

    test('the export window fits the screen', async ({ page }) => {
      await page.goto('./#/palettes');
      await page.getByLabel('Palette name').fill(longName);
      await page
        .getByRole('button', { name: 'Export palette as code' })
        .click();
      await expect(
        page.getByRole('dialog', { name: 'Export code' })
      ).toBeVisible();
      await expectNoSideScroll(page);

      // The window itself must stay inside the screen too.
      const box = await page
        .getByRole('dialog', { name: 'Export code' })
        .boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    });

    test('a shared palette fits the screen', async ({ page }) => {
      await page.goto(
        './#/p/5b3df5-14b8a6-f2b51d-e5484d-0ea5e9-8e4ec6-30a46c-f76b15' +
          `?name=${encodeURIComponent(longName)}`
      );
      await expect(page.getByRole('heading', { name: longName })).toBeVisible();
      await expectNoSideScroll(page);
    });
  });
}
