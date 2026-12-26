import { expect, test } from '@playwright/test';
import {
  expectRecipeLibraryContains,
  expectRecipeLibraryOmits,
  expectRecipeListReady,
  expectSignInRejected,
  expectTripListReady,
  signInWithForm,
} from '../helpers/auth';
import { PERSONAS } from '../helpers/personas';
import { recipeJson } from '../helpers/recipe';

test.describe('auth-emulator multi-role workflows', () => {
  test('unauthenticated visitors see the sign-in gate', async ({ page }) => {
    await page.goto('/tools/recipe-standardizer');
    await expect(page.getByRole('heading', { name: 'Log in to Recipe Standardizer' })).toBeVisible();
    await page.goto('/tools/trip-cost');
    await expect(page.getByRole('heading', { name: 'Log in to Trip Cost' })).toBeVisible();
    await page.goto('/tools/transcriber');
    await expect(page.getByRole('heading', { name: 'Transcriber' })).toBeVisible();
  });

  test('wrong password stays on the sign-in gate', async ({ page }) => {
    await page.goto('/tools/recipe-standardizer');
    await page.getByLabel('Email').fill(PERSONAS.owner.email);
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Log In' }).click();
    await expectSignInRejected(page);
    await expect(page.getByRole('heading', { name: 'Log in to Recipe Standardizer' })).toBeVisible();
  });

  test('ordinary verified user can open Recipe Standardizer and sign out', async ({ page }) => {
    await page.goto('/tools/recipe-standardizer');
    await signInWithForm(page, 'owner');
    await expectRecipeListReady(page);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { name: 'Log in to Recipe Standardizer' })).toBeVisible();
  });

  test('unverified user can sign in to an ordinary tool', async ({ page }) => {
    await page.goto('/tools/recipe-standardizer');
    await signInWithForm(page, 'unverified');
    await expectRecipeListReady(page);
  });

  test('non-admin is blocked from Transcriber while the admin persona is allowed', async ({ page }) => {
    await page.goto('/tools/transcriber');
    await signInWithForm(page, 'owner');
    await expect(page.getByText('This tool is private and restricted to the site owner.')).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByLabel('Email')).toBeVisible();
    await signInWithForm(page, 'admin');
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText('This tool is private and restricted to the site owner.')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: /Transcriber/i })).toBeVisible();
  });

  test('a Date Night non-participant can sign out and switch accounts', async ({ page }) => {
    await page.goto('/tools/date-night');
    await signInWithForm(page, 'admin');
    await expect(page.getByRole('heading', { name: 'Date Night Roulette' })).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByLabel('Email')).toBeVisible();

    await signInWithForm(page, 'outsider');
    await expect(page.getByRole('heading', { name: 'Date Night is limited to invited participants' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Date Night Roulette' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByLabel('Email')).toBeVisible();

    await signInWithForm(page, 'admin');
    await expect(page.getByRole('heading', { name: 'Date Night Roulette' })).toBeVisible();
  });

  test('admin can create a Trip Cost trip; an outsider cannot see it', async ({ page, browser }) => {
    await page.goto('/tools/trip-cost');
    await signInWithForm(page, 'admin');
    await expectTripListReady(page);
    await expect(page.getByText('Admin')).toBeVisible();
    const tripName = `Harness Trip ${Date.now()}`;
    await page.getByLabel('Trip name').fill(tripName);
    await page.getByRole('button', { name: 'Create Trip' }).click();
    await expect(page.getByRole('heading', { name: tripName })).toBeVisible();

    const outsider = await browser.newContext();
    const outsiderPage = await outsider.newPage();
    await outsiderPage.goto('/tools/trip-cost');
    await signInWithForm(outsiderPage, 'outsider');
    await expectTripListReady(outsiderPage);
    await expect(outsiderPage.getByText('No trips available. Ask an admin to add you to a trip.')).toBeVisible();
    await expect(outsiderPage.getByRole('heading', { name: tripName })).toHaveCount(0);
    await outsider.close();
  });

  test('recipe documents stay private to the signed-in owner', async ({ page, browser }) => {
    const recipeName = `Owner Cookies ${Date.now()}`;
    await page.goto('/tools/recipe-standardizer');
    await signInWithForm(page, 'owner');
    await expectRecipeListReady(page);
    await page.getByLabel('Paste recipe JSON').fill(recipeJson(recipeName));
    await page.getByRole('button', { name: 'Import recipe' }).click();
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText(`Saved “${recipeName}”.`)).toBeVisible();
    await expectRecipeLibraryContains(page, recipeName);

    const other = await browser.newContext();
    const otherPage = await other.newPage();
    await otherPage.goto('/tools/recipe-standardizer');
    await signInWithForm(otherPage, 'member');
    await expect(otherPage.getByText('No saved recipes yet')).toBeVisible();
    await expectRecipeLibraryOmits(otherPage, recipeName);
    await other.close();
  });

  test('Calorie Tracker signs in against the Auth emulator', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('firebaseEmulator', '1'));
    await page.goto('/tools/CalorieTracker/index.html?firebaseEmulator=1');
    await expect(page.locator('#user-status')).toContainText(/Guest/i, { timeout: 20_000 });
    // Logout immediately falls back to anonymous guest sign-in, so open the
    // account modal directly and replace the guest session with email auth.
    await page.evaluate(() => document.getElementById('login-modal')?.classList.remove('hidden'));
    const login = page.locator('#login-modal');
    await expect(login).toBeVisible();
    await page.locator('#email-input').fill(PERSONAS.owner.email);
    await page.locator('#password-input').fill(PERSONAS.owner.password);
    await page.locator('#login-btn').click();
    await expect(page.locator('#user-status')).toContainText(PERSONAS.owner.email, { timeout: 20_000 });
  });
});
