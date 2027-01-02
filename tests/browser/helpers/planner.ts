import { expect, type Page } from '@playwright/test';
import { signInWithForm } from './auth';
import type { PersonaName } from './personas';

export async function signInPlanner(page: Page, persona: PersonaName = 'owner'): Promise<void> {
  await page.goto('/tools/trip-planner');
  await signInWithForm(page, persona);
  await waitForPlannerShell(page);
}

export async function waitForPlannerShell(page: Page): Promise<void> {
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await expect.poll(async () => {
    if (await page.getByRole('heading', { name: 'Trip Planner' }).isVisible().catch(() => false)) {
      return 'planner';
    }
    if (await page.getByRole('heading', { name: 'New Trip Planner' }).isVisible().catch(() => false)) {
      return 'create';
    }
    if (await page.getByText('Loading planner').isVisible().catch(() => false)) {
      return 'loading';
    }
    const start = page.getByRole('button', { name: 'Start planning' });
    if (await start.isVisible().catch(() => false)) {
      return 'empty';
    }
    return 'loading';
  }).toMatch(/planner|empty|create/);
}

export async function openPlanner(page: Page, name: string): Promise<void> {
  await waitForPlannerShell(page);
  const switcher = page.getByLabel('Switch planner');
  const opener = page.getByLabel('Open planner');
  if (await switcher.isVisible().catch(() => false)) {
    await switcher.selectOption({ label: name }, { force: true });
  } else if (await opener.isVisible().catch(() => false)) {
    await opener.selectOption({ label: name });
  }
  await expect(page.getByRole('heading', { name: 'Trip Planner' })).toBeVisible();
  await expect.poll(async () =>
    page.getByLabel('Switch planner').evaluate((element) => (element as HTMLSelectElement).selectedOptions[0]?.textContent ?? ''),
  ).toBe(name);
}

export async function createPlanner(
  page: Page,
  options: { name: string; startDate: string; endDate: string; timezone: string },
): Promise<void> {
  await waitForPlannerShell(page);
  if (await page.getByRole('heading', { name: 'Trip Planner' }).isVisible().catch(() => false)) {
    await page.getByRole('button', { name: 'New planner' }).click();
  } else {
    await page.getByRole('button', { name: 'Start planning' }).click();
  }
  await page.getByLabel('Planner name').fill(options.name);
  await page.getByLabel('Start date').fill(options.startDate);
  await page.getByLabel('End date').fill(options.endDate);
  await page.getByLabel('Planner timezone').selectOption(options.timezone);
  await page.getByRole('button', { name: 'Create Planner' }).click();
  await expect(page.getByRole('heading', { name: 'Trip Planner' })).toBeVisible();
  await expect(page.getByLabel('Switch planner')).toContainText(options.name);
  await expect.poll(async () =>
    page.getByLabel('Switch planner').evaluate((element) => (element as HTMLSelectElement).selectedOptions[0]?.textContent ?? ''),
  ).toBe(options.name);
}

export async function addBlock(
  page: Page,
  options: { dayDate: string; title: string; start: string; end: string; recurrenceCount?: number },
): Promise<void> {
  const day = page.getByRole('gridcell', { name: `Itinerary for ${options.dayDate}` });
  await expect(day).toBeVisible();
  await day.getByRole('button', { name: 'Block' }).first().click();
  await expect(page.getByRole('heading', { name: 'Add itinerary item' })).toBeVisible();
  await page.getByLabel('Title').fill(options.title);
  await page.getByLabel('Start time').fill(options.start);
  await page.getByLabel('End time').fill(options.end);
  if (options.recurrenceCount) {
    await page.getByLabel('Recurrence').selectOption('daily-count');
    await page.getByLabel('Number of days').fill(String(options.recurrenceCount));
  }
  await page.getByRole('button', { name: 'Save item' }).click();
  await expect(page.getByRole('heading', { name: 'Add itinerary item' })).toHaveCount(0);
  await expect(page.getByText(options.title).first()).toBeVisible();
}
