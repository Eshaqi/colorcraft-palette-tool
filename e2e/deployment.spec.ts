import { expect, test } from '@playwright/test';
import { basePath, searchLabel } from './helpers';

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
