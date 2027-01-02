import { expect, test } from '@playwright/test';
import { addBlock, createPlanner, openPlanner, signInPlanner } from '../helpers/planner';

test.describe('Trip Planner timezone, recurrence, and local state', () => {
  test('Chicago and Tokyo browsers store the same Tokyo 09:00 instant', async ({ browser }) => {
    const stamp = Date.now();
    const plannerName = `Tokyo TZ ${stamp}`;
    const chicago = await browser.newContext({ timezoneId: 'America/Chicago' });
    const tokyo = await browser.newContext({ timezoneId: 'Asia/Tokyo' });
    const chicagoPage = await chicago.newPage();
    const tokyoPage = await tokyo.newPage();

    await signInPlanner(chicagoPage);
    await createPlanner(chicagoPage, {
      name: plannerName,
      startDate: '2024-05-20',
      endDate: '2024-05-21',
      timezone: 'Asia/Tokyo',
    });
    await addBlock(chicagoPage, {
      dayDate: '2024-05-20',
      title: `Chicago create ${stamp}`,
      start: '09:00',
      end: '10:00',
    });
    await expect(chicagoPage.getByText('9:00 AM – 10:00 AM')).toBeVisible();

    await signInPlanner(tokyoPage);
    await openPlanner(tokyoPage, plannerName);
    await expect(tokyoPage.getByText(`Chicago create ${stamp}`)).toBeVisible();
    await expect(tokyoPage.getByText('9:00 AM – 10:00 AM')).toBeVisible();
    await addBlock(tokyoPage, {
      dayDate: '2024-05-21',
      title: `Tokyo create ${stamp}`,
      start: '09:00',
      end: '10:00',
    });

    await chicagoPage.reload();
    await signInPlanner(chicagoPage);
    await openPlanner(chicagoPage, plannerName);
    await expect(chicagoPage.getByText(`Tokyo create ${stamp}`)).toBeVisible();
    await expect(chicagoPage.getByText('9:00 AM – 10:00 AM').first()).toBeVisible();

    await chicago.close();
    await tokyo.close();
  });

  test('series time edits keep one occurrence on each planner day', async ({ page }) => {
    const stamp = Date.now();
    await signInPlanner(page);
    await createPlanner(page, {
      name: `Series ${stamp}`,
      startDate: '2026-03-07',
      endDate: '2026-03-09',
      timezone: 'America/New_York',
    });
    await addBlock(page, {
      dayDate: '2026-03-07',
      title: `Series meal ${stamp}`,
      start: '09:00',
      end: '10:00',
      recurrenceCount: 3,
    });
    await expect(page.getByText(`Series meal ${stamp}`)).toHaveCount(3);
    await page.getByText(`Series meal ${stamp}`).first().click();
    await expect(page.getByRole('heading', { name: 'Edit itinerary item' })).toBeVisible();
    await page.getByLabel('Apply to all events in this series?').check();
    await page.getByLabel('Start time').fill('11:00');
    await page.getByLabel('End time').fill('12:00');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByRole('heading', { name: 'Edit itinerary item' })).toHaveCount(0);
    await expect(page.getByText(`Series meal ${stamp}`)).toHaveCount(3);
    await expect(page.getByText('11:00 AM – 12:00 PM')).toHaveCount(3);
  });

  test('rejects a nonexistent DST clock time and keeps overnight items on the next day', async ({ page }) => {
    const stamp = Date.now();
    await signInPlanner(page);
    await createPlanner(page, {
      name: `DST ${stamp}`,
      startDate: '2026-03-07',
      endDate: '2026-03-08',
      timezone: 'America/New_York',
    });
    const day = page.getByRole('gridcell', { name: 'Itinerary for 2026-03-08' });
    await day.getByRole('button', { name: 'Block' }).first().click();
    await page.getByLabel('Title').fill(`Gap ${stamp}`);
    await page.getByLabel('Start time').fill('02:30');
    await page.getByLabel('End time').fill('03:30');
    await page.getByRole('button', { name: 'Save item' }).click();
    await expect(page.getByText(/does not exist/i)).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();

    await addBlock(page, {
      dayDate: '2026-03-07',
      title: `Overnight ${stamp}`,
      start: '22:00',
      end: '01:00',
    });
    await expect(page.getByText('10:00 PM – 1:00 AM')).toBeVisible();
  });

  test('switching planners clears the previous day modal and restores a valid day', async ({ page }) => {
    const stamp = Date.now();
    await signInPlanner(page);
    await createPlanner(page, {
      name: `Planner A ${stamp}`,
      startDate: '2024-05-01',
      endDate: '2024-05-02',
      timezone: 'America/Chicago',
    });
    await addBlock(page, {
      dayDate: '2024-05-02',
      title: `Only A ${stamp}`,
      start: '09:00',
      end: '10:00',
    });
    await createPlanner(page, {
      name: `Planner B ${stamp}`,
      startDate: '2024-06-10',
      endDate: '2024-06-11',
      timezone: 'Asia/Tokyo',
    });
    await openPlanner(page, `Planner A ${stamp}`);
    await page.getByRole('gridcell', { name: 'Itinerary for 2024-05-02' }).getByRole('button', { name: 'Block' }).first().click();
    await expect(page.getByRole('heading', { name: 'Add itinerary item' })).toBeVisible();

    await openPlanner(page, `Planner B ${stamp}`);
    await expect(page.getByRole('heading', { name: 'Add itinerary item' })).toHaveCount(0);
    await expect(page.getByRole('gridcell', { name: 'Itinerary for 2024-06-10' })).toBeVisible();
    await expect(page.getByText(`Only A ${stamp}`)).toHaveCount(0);

    await openPlanner(page, `Planner A ${stamp}`);
    await expect(page.getByText(`Only A ${stamp}`)).toBeVisible();
    await expect(page.getByRole('gridcell', { name: 'Itinerary for 2024-05-01' })).toBeVisible();
  });

  test('clearing a time field does not crash the add-item modal', async ({ page }) => {
    const stamp = Date.now();
    await signInPlanner(page);
    await createPlanner(page, {
      name: `Clear time ${stamp}`,
      startDate: '2024-05-20',
      endDate: '2024-05-21',
      timezone: 'America/New_York',
    });
    await page.getByRole('gridcell', { name: 'Itinerary for 2024-05-20' }).getByRole('button', { name: 'Block' }).first().click();
    await expect(page.getByRole('heading', { name: 'Add itinerary item' })).toBeVisible();
    await page.getByLabel('Start time').fill('');
    await expect(page.getByRole('heading', { name: 'Add itinerary item' })).toBeVisible();
    await page.getByLabel('End time').fill('');
    await expect(page.getByLabel('Title')).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('heading', { name: 'Add itinerary item' })).toHaveCount(0);
  });

  test('editing a later fall-back occurrence keeps the later choice selected', async ({ page }) => {
    const stamp = Date.now();
    await signInPlanner(page);
    await createPlanner(page, {
      name: `Later DST ${stamp}`,
      startDate: '2026-11-01',
      endDate: '2026-11-02',
      timezone: 'America/New_York',
    });
    const day = page.getByRole('gridcell', { name: 'Itinerary for 2026-11-01' });
    await day.getByRole('button', { name: 'Block' }).first().click();
    await page.getByLabel('Title').fill(`Later ${stamp}`);
    await page.getByLabel('Start time').fill('01:30');
    await page.getByLabel('End time').fill('02:30');
    const laterOccurrence = page.getByLabel('Use the later occurrence');
    await expect(laterOccurrence).toBeVisible();
    await laterOccurrence.scrollIntoViewIfNeeded();
    await laterOccurrence.check({ force: true });
    await expect(laterOccurrence).toBeChecked();
    await page.getByRole('button', { name: 'Save item' }).click();
    await expect(page.getByRole('heading', { name: 'Add itinerary item' })).toHaveCount(0);
    await expect(page.getByText(`Later ${stamp}`)).toBeVisible();
    await page.getByText(`Later ${stamp}`).click();
    await expect(page.getByRole('heading', { name: 'Edit itinerary item' })).toBeVisible();
    await expect(page.getByLabel('Use the later occurrence')).toBeChecked();
    await page.getByLabel('Title').fill(`Later edited ${stamp}`);
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByRole('heading', { name: 'Edit itinerary item' })).toHaveCount(0);
    await expect(page.getByText(`Later edited ${stamp}`)).toBeVisible();
    await page.getByText(`Later edited ${stamp}`).click();
    await expect(page.getByLabel('Use the later occurrence')).toBeChecked();
  });

  test('a remembered missing planner recovers to an accessible planner', async ({ page }) => {
    const stamp = Date.now();
    await signInPlanner(page);
    await createPlanner(page, {
      name: `Recover ${stamp}`,
      startDate: '2024-05-20',
      endDate: '2024-05-21',
      timezone: 'America/Chicago',
    });
    await page.evaluate(() => {
      const key = Object.keys(window.localStorage).find((entry) =>
        entry.startsWith('trip-planner:selectedPlannerId:v1:'),
      );
      if (key) window.localStorage.setItem(key, 'missing-planner-id');
    });
    await page.reload();
    await signInPlanner(page);
    await expect(page.getByRole('heading', { name: 'Trip Planner' })).toBeVisible();
    await expect(page.getByText('Loading planner…')).toHaveCount(0);
    await expect(page.getByLabel('Switch planner')).toContainText(`Recover ${stamp}`);
  });
});
