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
import { addBlock, createPlanner, openPlanner, signInPlanner } from '../helpers/planner';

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

  test('concurrent Date Night accepts keep a single pending roll', async ({ browser }, testInfo) => {
    test.setTimeout(120_000);
    const project = testInfo.project.name;
    const ownerUid = await personaUid('owner');
    const memberUid = await personaUid('member');
    const setup = await browser.newContext();
    const setupPage = await setup.newPage();
    await prepareDateNight(setupPage, `Concurrent Date ${project} ${Date.now()}`, ownerUid, memberUid);
    await setup.close();

    const first = await browser.newContext();
    const second = await browser.newContext();
    const pageA = await first.newPage();
    const pageB = await second.newPage();
    await Promise.all([
      spinToAccept(pageA, 'owner'),
      spinToAccept(pageB, 'member'),
    ]);
    await expect(pageA.getByRole('button', { name: 'Accept' })).toBeVisible();
    await expect(pageB.getByRole('button', { name: 'Accept' })).toBeVisible();
    const attempts = { owner: false, member: false };
    const [resultA, resultB] = await Promise.all([
      clickAccept(pageA).then((result) => {
        attempts.owner = true;
        return result;
      }),
      clickAccept(pageB).then((result) => {
        attempts.member = true;
        return result;
      }),
    ]);
    expect(attempts).toEqual({ owner: true, member: true });
    expect([resultA, resultB].sort()).toEqual(['accepted', 'rejected']);
    await pageA.reload();
    await signInWithForm(pageA, 'owner');
    await expect(pageA.getByRole('heading', { name: 'Pinned Pending Card' })).toBeVisible();
    await expect(pageA.getByText('No pending roll right now.')).toHaveCount(0);
    await pageA.getByLabel('Status').selectOption('pending-review');
    await expect(pageA.locator('span.badge', { hasText: 'pending-review' })).toHaveCount(1);
    await archivePendingIfPresent(pageA);
    await expect(pageA.getByText('No pending roll right now.')).toBeVisible();
    await first.close();
    await second.close();
  });

  test('a Date Night participant cannot save the other person\'s review', async ({ browser }, testInfo) => {
    test.setTimeout(120_000);
    const ownerUid = await personaUid('owner');
    const memberUid = await personaUid('member');
    const setup = await browser.newContext();
    const setupPage = await setup.newPage();
    await prepareDateNight(setupPage, `Review Date ${testInfo.project.name} ${Date.now()}`, ownerUid, memberUid);
    await setup.close();

    const owner = await browser.newContext();
    const ownerPage = await owner.newPage();
    await spinToAccept(ownerPage, 'owner');
    expect(await clickAccept(ownerPage)).toBe('accepted');
    await expect(ownerPage.getByRole('button', { name: 'Save review' })).toHaveCount(1);
    await expect(ownerPage.getByText('Waiting for this participant to save their own review.')).toBeVisible();
    await archivePendingIfPresent(ownerPage);
    await owner.close();
  });

  test('archiving, deleting, and completing a pending Date Night date clears the pointer', async ({ browser }, testInfo) => {
    test.setTimeout(180_000);
    const ownerUid = await personaUid('owner');
    const memberUid = await personaUid('member');
    const setup = await browser.newContext();
    const setupPage = await setup.newPage();
    await prepareDateNight(setupPage, `Pointer Date ${testInfo.project.name} ${Date.now()}`, ownerUid, memberUid);
    await setup.close();

    const owner = await browser.newContext();
    const member = await browser.newContext();
    const ownerPage = await owner.newPage();
    const memberPage = await member.newPage();

    await spinToAccept(ownerPage, 'owner');
    expect(await clickAccept(ownerPage)).toBe('accepted');
    await expect(ownerPage.getByText('No pending roll right now.')).toHaveCount(0);
    await archivePendingIfPresent(ownerPage);
    await expect(ownerPage.getByText('No pending roll right now.')).toBeVisible();

    await spinToAccept(ownerPage, 'owner');
    expect(await clickAccept(ownerPage)).toBe('accepted');
    const pendingName = await ownerPage.locator('section').filter({
      has: ownerPage.getByRole('heading', { name: 'Pinned Pending Card' }),
    }).locator('p.text-lg').first().innerText();
    await ownerPage.getByLabel('Search').fill(pendingName);
    await ownerPage.getByLabel('Status').selectOption('pending-review');
    await ownerPage.getByRole('button', { name: 'Delete Record' }).first().click();
    await expect(ownerPage.getByText('No pending roll right now.')).toBeVisible();

    await spinToAccept(ownerPage, 'owner');
    expect(await clickAccept(ownerPage)).toBe('accepted');
    await ownerPage.getByRole('button', { name: 'Save review' }).click();
    await expect(ownerPage.getByRole('button', { name: 'Save review' })).toBeVisible();

    // The first Date Night sign-in seeds the admin as participant slot A, so the
    // other required review comes from admin rather than the later member UID.
    await memberPage.goto('/tools/date-night');
    await signInWithForm(memberPage, 'admin');
    await expect(memberPage.getByRole('heading', { name: 'Pinned Pending Card' })).toBeVisible();
    await expect(memberPage.getByText('No pending roll right now.')).toHaveCount(0);
    await expect(memberPage.getByText(/Saved score:/)).toBeVisible();
    await memberPage.getByRole('button', { name: 'Save review' }).click();
    const pendingEmpty = ownerPage.getByText('No pending roll right now.');
    const complete = ownerPage.getByRole('button', { name: 'Mark as Completed (already has both reviews)' });
    await expect(pendingEmpty.or(complete)).toBeVisible({ timeout: 20_000 });
    if (await pendingEmpty.count() === 0) {
      try {
        await complete.click({ timeout: 10_000 });
      } catch (error) {
        if (await pendingEmpty.count() === 0) throw error;
      }
    }
    await expect(pendingEmpty).toBeVisible();
    await owner.close();
    await member.close();
  });

  test('concurrent Trip Planner events and participants both persist', async ({ browser }) => {
    test.setTimeout(120_000);
    const stamp = Date.now();
    const plannerName = `Concurrent Planner ${stamp}`;
    const setup = await browser.newContext();
    const setupPage = await setup.newPage();
    await signInPlanner(setupPage);
    await createPlanner(setupPage, {
      name: plannerName,
      startDate: '2024-05-20',
      endDate: '2024-05-21',
      timezone: 'Asia/Tokyo',
    });
    await setup.close();

    const first = await browser.newContext();
    const second = await browser.newContext();
    const pageA = await first.newPage();
    const pageB = await second.newPage();
    await Promise.all([signInPlanner(pageA), signInPlanner(pageB)]);
    await Promise.all([
      openPlanner(pageA, plannerName),
      openPlanner(pageB, plannerName),
    ]);
    await Promise.all([
      addBlock(pageA, { dayDate: '2024-05-20', title: `Event A ${stamp}`, start: '09:00', end: '10:00' }),
      addBlock(pageB, { dayDate: '2024-05-20', title: `Event B ${stamp}`, start: '11:00', end: '12:00' }),
    ]);
    await Promise.all([
      pageA.getByLabel('Participant name').fill(`Alex ${stamp}`),
      pageB.getByLabel('Participant name').fill(`Blair ${stamp}`),
    ]);
    await Promise.all([
      pageA.getByRole('button', { name: 'Add participant' }).click(),
      pageB.getByRole('button', { name: 'Add participant' }).click(),
    ]);
    await expect(pageA.getByText(`Alex ${stamp}`, { exact: true })).toBeVisible();
    await expect(pageB.getByText(`Blair ${stamp}`, { exact: true })).toBeVisible();
    await expect(pageA.getByText(`Blair ${stamp}`, { exact: true })).toBeVisible();
    await expect(pageB.getByText(`Alex ${stamp}`, { exact: true })).toBeVisible();
    await pageA.reload();
    await signInPlanner(pageA);
    await openPlanner(pageA, plannerName);
    await expect(pageA.getByText(`Event A ${stamp}`)).toBeVisible();
    await expect(pageA.getByText(`Event B ${stamp}`)).toBeVisible();
    await expect(pageA.getByText(`Alex ${stamp}`, { exact: true })).toBeVisible();
    await expect(pageA.getByText(`Blair ${stamp}`, { exact: true })).toBeVisible();
    await first.close();
    await second.close();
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

async function prepareDateNight(
  page: Page,
  idea: string,
  ownerUid: string,
  memberUid: string,
): Promise<void> {
  await page.goto('/tools/date-night');
  await signInWithForm(page, 'admin');
  await expect(page.getByRole('heading', { name: 'Date Night Roulette' })).toBeVisible();
  await page.getByLabel('Name', { exact: true }).fill(idea);
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByRole('paragraph').filter({ hasText: idea })).toBeVisible();
  await page.getByLabel('Participant UID').fill(ownerUid);
  await page.getByLabel('Display Name').first().fill('Owner Example');
  await page.getByRole('button', { name: 'Add or update participant' }).click();
  await page.getByLabel('Participant UID').fill(memberUid);
  await page.getByLabel('Display Name').first().fill('Member Example');
  await page.getByRole('button', { name: 'Add or update participant' }).click();
  await expect(page.getByText(ownerUid)).toBeVisible();
  await expect(page.getByText(memberUid)).toBeVisible();
  await archivePendingIfPresent(page);
  await expect(page.getByText('No pending roll right now.')).toBeVisible();
}

async function archivePendingIfPresent(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Pinned Pending Card' })).toBeVisible();
  if (await page.getByText('No pending roll right now.').count()) return;
  await page.getByRole('button', { name: 'Cancel Spin' }).click();
  await expect(page.getByText('No pending roll right now.')).toBeVisible();
}

async function spinToAccept(page: Page, persona: 'owner' | 'member'): Promise<void> {
  await page.goto('/tools/date-night');
  await signInWithForm(page, persona);
  await expect(page.getByRole('heading', { name: 'Date Night Roulette' })).toBeVisible();
  await expect(page.getByText('No pending roll right now.')).toBeVisible();
  await page.getByRole('button', { name: 'Spin Roulette' }).click();
  await expect(page.getByRole('button', { name: 'Accept' })).toBeVisible({ timeout: 30_000 });
}

async function clickAccept(page: Page): Promise<'accepted' | 'rejected'> {
  const accept = page.getByRole('button', { name: 'Accept' });
  await expect(accept).toBeVisible();
  await accept.click();
  const pendingBlock = page.getByText('A pending date already exists');
  await Promise.race([
    accept.waitFor({ state: 'hidden', timeout: 15_000 }),
    pendingBlock.waitFor({ state: 'visible', timeout: 15_000 }),
  ]);
  if (await pendingBlock.isVisible().catch(() => false)) return 'rejected';
  await expect(accept).toHaveCount(0);
  await expect(page.getByText('No pending roll right now.')).toHaveCount(0);
  return 'accepted';
}
