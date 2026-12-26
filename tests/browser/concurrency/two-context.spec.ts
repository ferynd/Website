import { expect, test, type Page } from '@playwright/test';
import {
  expectRecipeLibraryContains,
  expectRecipeLibraryOmits,
  expectRecipeListReady,
  expectTripListReady,
  signInWithForm,
} from '../helpers/auth';
import { PERSONAS } from '../helpers/personas';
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

  test('concurrent Trip Cost expenses from two contexts both persist', async ({ browser }) => {
    test.setTimeout(120_000);
    const setup = await browser.newContext();
    const setupPage = await setup.newPage();
    const tripName = `Concurrent Trip ${Date.now()}`;
    await setupPage.goto('/tools/trip-cost');
    await signInWithForm(setupPage, 'admin');
    await expectTripListReady(setupPage);
    await setupPage.getByLabel('Trip name').fill(tripName);
    await setupPage.getByRole('button', { name: 'Create Trip' }).click();
    await expect(setupPage.getByRole('heading', { name: tripName, level: 2 })).toBeVisible();
    await openTripCard(setupPage, tripName);
    await setupPage.getByRole('tab', { name: 'Participants & Settings' }).click();
    await setupPage.getByLabel('Traveler name').fill('Alex');
    await setupPage.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(setupPage.getByRole('button', { name: 'Remove Alex' })).toBeVisible();
    await setup.close();

    const first = await browser.newContext();
    const second = await browser.newContext();
    const pageA = await first.newPage();
    const pageB = await second.newPage();
    await Promise.all([
      openAdminTrip(pageA, tripName),
      openAdminTrip(pageB, tripName),
    ]);
    await Promise.all([
      addTripExpense(pageA, 'Dinner A', '24.00'),
      addTripExpense(pageB, 'Dinner B', '18.00'),
    ]);
    await openAdminTrip(pageA, tripName);
    await expect(pageA.getByRole('row', { name: /Dinner A/ })).toBeVisible();
    await expect(pageA.getByRole('row', { name: /Dinner B/ })).toBeVisible();
    await first.close();
    await second.close();
  });

  test('concurrent Date Night accepts keep a single pending roll', async ({ browser }) => {
    test.setTimeout(120_000);
    const ownerUid = await personaUid('owner');
    const memberUid = await personaUid('member');
    const setup = await browser.newContext();
    const setupPage = await setup.newPage();
    const idea = `Concurrent Date ${Date.now()}`;
    await setupPage.goto('/tools/date-night');
    await signInWithForm(setupPage, 'admin');
    await expect(setupPage.getByRole('heading', { name: 'Date Night Roulette' })).toBeVisible();
    await setupPage.getByLabel('Name', { exact: true }).fill(idea);
    await setupPage.getByRole('button', { name: 'Create' }).click();
    await expect(setupPage.getByRole('paragraph').filter({ hasText: idea })).toBeVisible();
    await setupPage.getByLabel('Participant UID').fill(ownerUid);
    await setupPage.getByLabel('Display Name').first().fill('Owner Example');
    await setupPage.getByRole('button', { name: 'Add or update participant' }).click();
    await setupPage.getByLabel('Participant UID').fill(memberUid);
    await setupPage.getByLabel('Display Name').first().fill('Member Example');
    await setupPage.getByRole('button', { name: 'Add or update participant' }).click();
    await expect(setupPage.getByText(ownerUid)).toBeVisible();
    await expect(setupPage.getByText(memberUid)).toBeVisible();
    await setup.close();

    const first = await browser.newContext();
    const second = await browser.newContext();
    const pageA = await first.newPage();
    const pageB = await second.newPage();
    await Promise.all([
      acceptSpunDate(pageA, 'owner'),
      acceptSpunDate(pageB, 'member'),
    ]);
    await pageA.reload();
    await signInWithForm(pageA, 'owner');
    await expect(pageA.getByRole('heading', { name: 'Pinned Pending Card' })).toBeVisible();
    await expect(pageA.getByText('No pending roll right now.')).toHaveCount(0);
    await pageA.getByLabel('Status').selectOption('pending-review');
    await expect(pageA.locator('span.badge', { hasText: 'pending-review' })).toHaveCount(1);
    await first.close();
    await second.close();
  });

  test('a Date Night participant cannot save the other person\'s review', async ({ browser }) => {
    test.setTimeout(120_000);
    const ownerUid = await personaUid('owner');
    const memberUid = await personaUid('member');
    const setup = await browser.newContext();
    const setupPage = await setup.newPage();
    const idea = `Review Date ${Date.now()}`;
    await setupPage.goto('/tools/date-night');
    await signInWithForm(setupPage, 'admin');
    await expect(setupPage.getByRole('heading', { name: 'Date Night Roulette' })).toBeVisible();
    await setupPage.getByLabel('Name', { exact: true }).fill(idea);
    await setupPage.getByRole('button', { name: 'Create' }).click();
    await expect(setupPage.getByRole('paragraph').filter({ hasText: idea })).toBeVisible();
    await setupPage.getByLabel('Participant UID').fill(ownerUid);
    await setupPage.getByLabel('Display Name').first().fill('Owner Example');
    await setupPage.getByRole('button', { name: 'Add or update participant' }).click();
    await setupPage.getByLabel('Participant UID').fill(memberUid);
    await setupPage.getByLabel('Display Name').first().fill('Member Example');
    await setupPage.getByRole('button', { name: 'Add or update participant' }).click();
    await setup.close();

    const owner = await browser.newContext();
    const ownerPage = await owner.newPage();
    await acceptSpunDate(ownerPage, 'owner');
    await expect(ownerPage.getByRole('button', { name: 'Save review' })).toHaveCount(1);
    await expect(ownerPage.getByText('Waiting for this participant to save their own review.')).toBeVisible();
    await owner.close();
  });
});

async function openTripCard(page: Page, tripName: string): Promise<void> {
  const card = page.locator('div.rounded-lg').filter({
    has: page.getByRole('heading', { name: tripName, level: 2 }),
  });
  await card.getByRole('button', { name: 'Open' }).click();
  await expect(page.getByRole('heading', { name: tripName, level: 1 })).toBeVisible();
}

async function openAdminTrip(page: Page, tripName: string): Promise<void> {
  await page.goto('/tools/trip-cost');
  await signInWithForm(page, 'admin');
  await expectTripListReady(page);
  await openTripCard(page, tripName);
}

async function addTripExpense(page: Page, description: string, amount: string): Promise<void> {
  await page.getByRole('button', { name: 'Add expense' }).click();
  await page.getByLabel('Description').fill(description);
  await page.getByLabel('Amount ($)').fill(amount);
  await page.getByLabel('Who paid').selectOption({ label: 'Alex' });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText(description)).toBeVisible();
}

async function personaUid(persona: 'owner' | 'member'): Promise<string> {
  const user = PERSONAS[persona];
  const response = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: user.email, password: user.password, returnSecureToken: true }),
  });
  const body = await response.json() as { localId?: string };
  if (!body.localId) throw new Error(`Could not resolve uid for ${persona}`);
  return body.localId;
}

async function acceptSpunDate(page: Page, persona: 'owner' | 'member'): Promise<void> {
  await page.goto('/tools/date-night');
  await signInWithForm(page, persona);
  await expect(page.getByRole('heading', { name: 'Date Night Roulette' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pinned Pending Card' })).toBeVisible();
  if (await page.getByText('No pending roll right now.').count() === 0) return;

  await page.getByRole('button', { name: 'Spin Roulette' }).click();
  const accept = page.getByRole('button', { name: 'Accept' });
  const pendingBlock = page.getByText('A pending date already exists');
  const archiveDialog = page.getByRole('heading', { name: 'Pending review exists' });
  await Promise.race([
    accept.waitFor({ state: 'visible', timeout: 30_000 }),
    pendingBlock.waitFor({ state: 'visible', timeout: 30_000 }),
    archiveDialog.waitFor({ state: 'visible', timeout: 30_000 }),
  ]);
  if (await archiveDialog.isVisible().catch(() => false)) {
    await page.getByRole('button', { name: 'Cancel' }).click();
    return;
  }
  if (await accept.isVisible().catch(() => false)) {
    await accept.click();
    await Promise.race([
      page.getByText('No pending roll right now.').waitFor({ state: 'hidden', timeout: 15_000 }),
      pendingBlock.waitFor({ state: 'visible', timeout: 15_000 }),
    ]);
  }
}
