import { expect, type Page } from '@playwright/test';
import { PERSONAS, type PersonaName } from './personas';

export async function expectSignInRejected(page: Page): Promise<void> {
  await expect(page.getByText(/Firebase:|auth\/|invalid-credential|wrong-password|INVALID_/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /Sign out|Log out/i })).toHaveCount(0);
}

export async function signInWithForm(page: Page, persona: PersonaName): Promise<void> {
  const user = PERSONAS[persona];
  const email = page.getByLabel('Email');
  const signedIn = page.getByRole('button', { name: /Sign out|Log out/i });
  await Promise.race([
    email.waitFor({ state: 'visible' }),
    signedIn.waitFor({ state: 'visible' }),
  ]);
  if (await signedIn.isVisible().catch(() => false) && !(await email.isVisible().catch(() => false))) {
    return;
  }
  await email.fill(user.email);
  await page.getByLabel('Password').fill(user.password);
  await page.getByRole('button', { name: 'Log In' }).click();
  await expect(signedIn).toBeVisible();
  await expect(email).toHaveCount(0);
}

export async function expectSignedInHeading(page: Page, heading: string): Promise<void> {
  await expect(page.getByRole('heading', { name: heading })).toBeVisible();
}

export async function expectRecipeListReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Recipe Standardizer' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  const libraryToggle = page.getByRole('button', { name: /Recipe library & import/ });
  await expect(libraryToggle).toBeVisible();
  if (await libraryToggle.getAttribute('aria-expanded') !== 'true') {
    await libraryToggle.click();
  }
  await expect(libraryToggle).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(async () => {
    if (await page.getByText(/Could not load saved recipes/).count()) return 'error';
    if (await page.getByText('Loading saved recipes…').count()) return 'loading';
    if (await page.getByText('No saved recipes yet').count()) return 'empty';
    if (await page.getByRole('button', { name: 'Open', exact: true }).count()) return 'loaded';
    return 'pending';
  }).toMatch(/empty|loaded/);
}

export async function expectRecipeLibraryContains(page: Page, name: string): Promise<void> {
  await expectRecipeListReady(page);
  await expect(page.getByRole('listitem').filter({ hasText: name })).toBeVisible();
}

export async function expectRecipeLibraryOmits(page: Page, name: string): Promise<void> {
  await expectRecipeListReady(page);
  await expect(page.getByText(name)).toHaveCount(0);
}

export async function expectTripListReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Trip Cost Calculator' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
  await expect.poll(async () => {
    if (await page.getByText('Could not load your trips.').count()) return 'error';
    if (await page.getByText('Loading trips…').count()) return 'loading';
    if (await page.getByText(/No trips yet|No trips available/).count()) return 'empty';
    if (await page.getByRole('button', { name: 'Open' }).count()) return 'loaded';
    return 'pending';
  }).toMatch(/empty|loaded/);
}
