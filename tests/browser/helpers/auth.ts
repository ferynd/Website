import { expect, type Page } from '@playwright/test';
import { PERSONAS, type PersonaName } from './personas';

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
}

export async function expectSignedInHeading(page: Page, heading: string): Promise<void> {
  await expect(page.getByRole('heading', { name: heading })).toBeVisible();
}
