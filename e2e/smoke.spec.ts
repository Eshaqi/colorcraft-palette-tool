import { readFile } from 'node:fs/promises';
import { expect, test, type Download } from '@playwright/test';

const basePath = process.env.BASE_PATH ?? '/colorcraft-palette-tool/';
const searchLabel = 'Search by HEX, RGB or HSL';

async function readDownload(download: Download): Promise<string> {
  return readFile(await download.path(), 'utf8');
}

test.describe('deployment', () => {
  test('loads without errors and every asset uses the base path', async ({
    page,
  }) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') problems.push(`console: ${m.text()}`);
    });
    page.on('response', (r) => {
      if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
    });

    await page.goto('./');

    await expect(page).toHaveTitle('ColorCraft Palette Tool');
    await expect(
      page.getByRole('heading', { name: 'Find a color' })
    ).toBeVisible();
    await expect(page.getByLabel(searchLabel)).toHaveValue('#5B3DF5');

    // A wrong base path can still "work" locally because the server falls back
    // to index.html, so check the URLs in the page directly.
    const urls = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>(
          'script[src], link[rel="stylesheet"], link[rel="icon"]'
        )
      ).map((el) => ('src' in el ? el.src : el.href))
    );
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      expect(
        new URL(url).pathname.startsWith(basePath),
        `${url} should start with ${basePath}`
      ).toBe(true);
    }

    expect(problems).toEqual([]);
  });

  test('PWA manifest starts inside its own scope', async ({
    request,
    baseURL,
  }) => {
    const manifestUrl = new URL('manifest.webmanifest', baseURL).href;
    const response = await request.get(manifestUrl);
    expect(response.ok()).toBe(true);

    const manifest = (await response.json()) as {
      start_url: string;
      scope: string;
    };
    const start = new URL(manifest.start_url, manifestUrl);
    const scope = new URL(manifest.scope, manifestUrl);

    expect(scope.pathname).toBe(basePath);
    expect(start.pathname.startsWith(scope.pathname)).toBe(true);
  });
});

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

test.describe('navigation', () => {
  test('switches tabs, works with Back, and survives a reload', async ({
    page,
  }) => {
    await page.goto('./');
    const explore = page.getByRole('link', { name: 'Explore' });
    const palettes = page.getByRole('link', { name: 'Palettes' });
    const exploreHeading = page.getByRole('heading', { name: 'Find a color' });
    const palettesHeading = page.getByRole('heading', { name: 'Palettes' });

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
});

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
