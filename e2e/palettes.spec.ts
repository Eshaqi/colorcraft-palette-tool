import { expect, test, type Page } from '@playwright/test';
import { readPaletteHexes, searchLabel } from './helpers';

test.describe('saved palettes', () => {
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

  test('saves the editor palette and keeps it after a reload', async ({
    page,
  }) => {
    await page.goto('./#/palettes');
    await expect(page.getByText('No saved palettes yet')).toBeVisible();

    await page.getByRole('button', { name: 'Save palette' }).click();
    await expect(page.getByText('Palette 1', { exact: true })).toBeVisible();
    await expect(page.getByText('5 colors')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Palette 1', { exact: true })).toBeVisible();
  });
});

test.describe('palette editor', () => {
  test('locked colors never change when regenerating', async ({ page }) => {
    await page.goto('./#/palettes');
    const before = await readPaletteHexes(page);
    expect(before).toHaveLength(5);
    expect(new Set(before).size).toBe(5);

    await page.getByRole('button', { name: `Lock ${before[0]}` }).click();
    await page.getByRole('button', { name: `Lock ${before[2]}` }).click();

    for (let i = 0; i < 5; i++) {
      await page.getByRole('button', { name: 'Regenerate' }).click();
    }

    const after = await readPaletteHexes(page);
    expect(after[0]).toBe(before[0]);
    expect(after[2]).toBe(before[2]);
    expect([after[1], after[3], after[4]]).not.toEqual([
      before[1],
      before[3],
      before[4],
    ]);
  });

  test('explains when every color is locked', async ({ page }) => {
    await page.goto('./#/palettes');
    for (const hex of await readPaletteHexes(page)) {
      await page.getByRole('button', { name: `Lock ${hex}` }).click();
    }
    await page.getByRole('button', { name: 'Regenerate' }).click();
    await expect(page.getByText('Unlock a color to regenerate')).toBeVisible();
  });

  test('Space regenerates, and undo and redo walk back and forth', async ({
    page,
  }) => {
    await page.goto('./#/palettes');
    const undo = page.getByRole('button', { name: 'Undo' });
    const redo = page.getByRole('button', { name: 'Redo' });
    await expect(undo).toBeDisabled();

    const start = await readPaletteHexes(page);
    await page.keyboard.press('Space');
    await expect.poll(() => readPaletteHexes(page)).not.toEqual(start);
    const regenerated = await readPaletteHexes(page);

    await undo.click();
    expect(await readPaletteHexes(page)).toEqual(start);
    await expect(undo).toBeDisabled();

    await redo.click();
    expect(await readPaletteHexes(page)).toEqual(regenerated);
    await expect(redo).toBeDisabled();
  });

  test('adds, reorders and removes colors, and rejects bad input', async ({
    page,
  }) => {
    await page.goto('./#/palettes');
    const codeInput = page.getByLabel('Add a color by code');
    const addButton = page.getByRole('button', { name: 'Add', exact: true });
    const before = await readPaletteHexes(page);

    await codeInput.fill('#1a2b3c');
    await addButton.click();
    expect(await readPaletteHexes(page)).toEqual([...before, '#1A2B3C']);

    await codeInput.fill('#1a2b3c');
    await addButton.click();
    await expect(page.getByText('is already in this palette')).toBeVisible();

    await codeInput.fill('banana');
    await addButton.click();
    await expect(page.getByText("That isn't a valid color")).toBeVisible();

    await page.getByRole('button', { name: `Move ${before[0]} later` }).click();
    expect(await readPaletteHexes(page)).toEqual([
      before[1],
      before[0],
      ...before.slice(2),
      '#1A2B3C',
    ]);

    await page.getByRole('button', { name: 'Remove #1A2B3C' }).click();
    expect(await readPaletteHexes(page)).toEqual([
      before[1],
      before[0],
      ...before.slice(2),
    ]);
  });

  test('stops at 8 colors', async ({ page }) => {
    await page.goto('./#/palettes');
    const codeInput = page.getByLabel('Add a color by code');
    const addButton = page.getByRole('button', { name: 'Add', exact: true });

    for (const hex of ['#111111', '#222222', '#333333']) {
      await codeInput.fill(hex);
      await addButton.click();
    }
    expect(await readPaletteHexes(page)).toHaveLength(8);
    await expect(addButton).toBeDisabled();
    await expect(
      page.getByRole('button', { name: 'Add current color' })
    ).toBeDisabled();
  });

  test('adds the color that is open on the Explore tab', async ({ page }) => {
    await page.goto('./');
    await page.getByLabel(searchLabel).fill('#ff0000');
    await page.getByRole('link', { name: 'Palettes' }).click();

    await page.getByRole('button', { name: 'Add current color' }).click();
    expect(await readPaletteHexes(page)).toContain('#FF0000');
  });
});

test.describe('managing saved palettes', () => {
  const savedPalettes = (page: Page) =>
    page.getByRole('region', { name: 'Saved palettes' }).getByRole('listitem');

  test('names a palette, updates it, and reopens it in the editor', async ({
    page,
  }) => {
    await page.goto('./#/palettes');

    // Save with a name typed in the field (Enter works too).
    await page.getByLabel('Palette name').fill('Brand v2');
    await page.getByLabel('Palette name').press('Enter');
    await expect(page.getByText('Brand v2', { exact: true })).toBeVisible();
    await expect(savedPalettes(page)).toHaveCount(1);

    // The editor is now connected to the saved palette.
    await expect(
      page.getByRole('button', { name: 'Update palette' })
    ).toBeVisible();

    // Change the colors and update. It must not create a second palette.
    await page.getByRole('button', { name: 'Regenerate' }).click();
    const updated = await readPaletteHexes(page);
    await page.getByRole('button', { name: 'Update palette' }).click();
    await expect(savedPalettes(page)).toHaveCount(1);

    // Change the editor again, then reopen the saved palette.
    await page.getByRole('button', { name: 'Regenerate' }).click();
    expect(await readPaletteHexes(page)).not.toEqual(updated);
    await page.getByRole('button', { name: 'Open Brand v2 in editor' }).click();
    expect(await readPaletteHexes(page)).toEqual(updated);
    await expect(page.getByLabel('Palette name')).toHaveValue('Brand v2');
  });

  test('gives automatic names that never repeat', async ({ page }) => {
    await page.goto('./#/palettes');
    await page.getByRole('button', { name: 'Save palette' }).click();
    await expect(page.getByText('Palette 1', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Save as new' }).click();
    await expect(page.getByText('Palette 2', { exact: true })).toBeVisible();
    await expect(savedPalettes(page)).toHaveCount(2);
  });

  test('renames a palette in place, and Escape cancels', async ({ page }) => {
    await page.goto('./#/palettes');
    await page.getByRole('button', { name: 'Save palette' }).click();

    await page.getByRole('button', { name: 'Rename Palette 1' }).click();
    await page.getByLabel('New name').fill('Sunset');
    await page.getByLabel('New name').press('Enter');
    await expect(page.getByText('Sunset', { exact: true })).toBeVisible();
    // The name field of the open palette follows the rename.
    await expect(page.getByLabel('Palette name')).toHaveValue('Sunset');

    await page.getByRole('button', { name: 'Rename Sunset' }).click();
    await page.getByLabel('New name').fill('Nope');
    await page.getByLabel('New name').press('Escape');
    await expect(page.getByText('Sunset', { exact: true })).toBeVisible();
    await expect(page.getByText('Nope')).toBeHidden();
  });

  test('duplicates and deletes palettes', async ({ page }) => {
    await page.goto('./#/palettes');
    await page.getByLabel('Palette name').fill('Sunset');
    await page.getByRole('button', { name: 'Save palette' }).click();

    await page.getByRole('button', { name: 'Duplicate Sunset' }).click();
    await expect(page.getByText('Sunset copy', { exact: true })).toBeVisible();
    await expect(savedPalettes(page)).toHaveCount(2);

    await page.getByRole('button', { name: 'Delete Sunset copy' }).click();
    await expect(savedPalettes(page)).toHaveCount(1);

    // Deleting the palette that is open in the editor disconnects it.
    await page.getByRole('button', { name: 'Delete Sunset' }).click();
    await expect(page.getByText('No saved palettes yet')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Save palette' })
    ).toBeVisible();
  });
});

test.describe('adding favorites to palettes', () => {
  /** Saves a favorite on the Explore tab. Does not reload the page. */
  async function saveFavorite(page: Page, color: string) {
    await page.getByRole('link', { name: 'Explore' }).click();
    await page.getByLabel(searchLabel).fill(color);
    await page.getByRole('button', { name: 'Save to favorites' }).click();
  }

  test('adds a favorite to a saved palette', async ({ page }) => {
    // Save a palette, then disconnect the editor from it.
    await page.goto('./#/palettes');
    await page.getByRole('button', { name: 'Save palette' }).click();
    await page.getByRole('button', { name: 'New palette' }).click();

    await saveFavorite(page, '#14b8a6');
    await page
      .getByLabel('Add #14B8A6 to a palette')
      .selectOption({ label: 'Palette 1' });
    await expect(page.getByText('Added #14B8A6 to "Palette 1"')).toBeVisible();

    // It is in the palette now, so the menu entry is turned off.
    await expect(
      page.getByRole('option', { name: 'Palette 1 (already added)' })
    ).toBeDisabled();

    await page.getByRole('link', { name: 'Palettes' }).click();
    await expect(page.getByText('6 colors')).toBeVisible();
  });

  test('adds a favorite to the editor palette', async ({ page }) => {
    await page.goto('./');
    await saveFavorite(page, '#14b8a6');
    await page
      .getByLabel('Add #14B8A6 to a palette')
      .selectOption({ label: 'Editor palette' });
    await expect(page.getByText('Added #14B8A6 to the editor')).toBeVisible();

    await page.getByRole('link', { name: 'Palettes' }).click();
    expect(await readPaletteHexes(page)).toContain('#14B8A6');
  });

  test('adds to the editor when that palette is open there', async ({
    page,
  }) => {
    await page.goto('./#/palettes');
    await page.getByRole('button', { name: 'Save palette' }).click();

    // Palette 1 is open in the editor, so the color goes through the editor.
    await saveFavorite(page, '#14b8a6');
    await page
      .getByLabel('Add #14B8A6 to a palette')
      .selectOption({ label: 'Palette 1' });
    await expect(page.getByText('Added #14B8A6 to the editor')).toBeVisible();

    await page.getByRole('link', { name: 'Palettes' }).click();
    expect(await readPaletteHexes(page)).toContain('#14B8A6');
    await expect(page.getByText('5 colors')).toBeVisible();

    await page.getByRole('button', { name: 'Update palette' }).click();
    await expect(page.getByText('6 colors')).toBeVisible();
  });
});
