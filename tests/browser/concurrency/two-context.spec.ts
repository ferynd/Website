import { expect, test, type Page } from '@playwright/test';
import {
  expectRecipeLibraryContains,
  expectRecipeLibraryOmits,
  expectRecipeListReady,
  signInWithForm,
} from '../helpers/auth';
import { recipeJson } from '../helpers/recipe';

async function importAndSave(page: Page, name: string): Promise<void> {
  await page.goto('/tools/recipe-standardizer');
  await signInWithForm(page, 'owner');
  await expectRecipeListReady(page);
  await page.getByLabel('Paste recipe JSON').fill(recipeJson(name));
  await page.getByRole('button', { name: 'Import recipe' }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText(`Saved “${name}”.`)).toBeVisible();
  await expectRecipeLibraryContains(page, name);
}

async function openSavedRecipe(page: Page, name: string): Promise<void> {
  await page.goto('/tools/recipe-standardizer');
  await signInWithForm(page, 'owner');
  await expectRecipeLibraryContains(page, name);
  await page.getByRole('listitem').filter({ hasText: name }).getByRole('button', { name: 'Open' }).click();
  await expect(page.getByLabel('Recipe name')).toHaveValue(name);
}

test.describe('two-context concurrency', () => {
  test('independent recipe writes from two contexts both persist', async ({ browser }) => {
    const first = await browser.newContext();
    const second = await browser.newContext();
    const pageA = await first.newPage();
    const pageB = await second.newPage();
    const nameA = `Context A ${Date.now()}`;
    const nameB = `Context B ${Date.now()}`;
    await Promise.all([
      importAndSave(pageA, nameA),
      importAndSave(pageB, nameB),
    ]);
    await pageA.reload();
    await expectRecipeListReady(pageA);
    await expect(pageA.getByText(nameA)).toBeVisible();
    await expect(pageA.getByText(nameB)).toBeVisible();
    await first.close();
    await second.close();
  });

  test('a stale second context cannot silently overwrite a newer recipe revision', async ({ browser }) => {
    const setup = await browser.newContext();
    const setupPage = await setup.newPage();
    const original = `Shared Recipe ${Date.now()}`;
    await importAndSave(setupPage, original);
    await setup.close();

    const first = await browser.newContext();
    const second = await browser.newContext();
    const pageA = await first.newPage();
    const pageB = await second.newPage();
    await openSavedRecipe(pageA, original);
    await openSavedRecipe(pageB, original);

    await pageA.getByLabel('Recipe name').fill(`${original} A`);
    await pageA.getByRole('button', { name: 'Save', exact: true }).click();
    await pageA.getByRole('button', { name: 'Update existing recipe' }).click();
    await expect(pageA.getByText(`Updated “${original} A”.`)).toBeVisible();

    await pageB.getByLabel('Recipe name').fill(`${original} B`);
    await pageB.getByRole('button', { name: 'Save', exact: true }).click();
    const update = pageB.getByRole('button', { name: 'Update existing recipe' });
    if (await update.isVisible().catch(() => false)) await update.click();
    await expect(pageB.getByRole('dialog', { name: /This recipe changed somewhere else/i })).toBeVisible();
    await expect(pageB.getByRole('button', { name: 'Overwrite it with my version' })).toBeVisible();

    await pageA.reload();
    await signInWithForm(pageA, 'owner');
    await expectRecipeLibraryContains(pageA, `${original} A`);
    await expectRecipeLibraryOmits(pageA, `${original} B`);
    await first.close();
    await second.close();
  });

  test('an outsider context cannot observe another user recipe write', async ({ browser }) => {
    const owner = await browser.newContext();
    const outsider = await browser.newContext();
    const ownerPage = await owner.newPage();
    const outsiderPage = await outsider.newPage();
    const name = `Private Concurrent ${Date.now()}`;
    await importAndSave(ownerPage, name);
    await expectRecipeLibraryContains(ownerPage, name);
    await outsiderPage.goto('/tools/recipe-standardizer');
    await signInWithForm(outsiderPage, 'outsider');
    await expect(outsiderPage.getByText('No saved recipes yet')).toBeVisible();
    await expectRecipeLibraryOmits(outsiderPage, name);
    await owner.close();
    await outsider.close();
  });
});
