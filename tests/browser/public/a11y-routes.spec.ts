import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Selected public routes that currently meet the critical/serious axe bar.
// /trips, /style-guide, and several static pages still have serious
// color-contrast findings; those remain AR-17.
const PUBLIC_ROUTES = [
  '/',
  '/games',
  '/tools',
];

test.describe('public route accessibility', () => {
  for (const route of PUBLIC_ROUTES) {
    test(`${route} has no critical or serious axe violations`, async ({ page }) => {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.ok()).toBeTruthy();
      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter((violation) => (
        violation.impact === 'critical' || violation.impact === 'serious'
      ));
      expect(blocking, JSON.stringify(blocking.map((item) => ({ id: item.id, impact: item.impact, nodes: item.nodes.length })))).toEqual([]);
    });
  }

  test('retired Japan and CIFI routes stay absent', async ({ page }) => {
    expect((await page.goto('/trips/JapanTrip.html'))?.status()).toBe(404);
    expect((await page.goto('/tools/cifi-research-estimator'))?.status()).toBe(404);
  });
});
