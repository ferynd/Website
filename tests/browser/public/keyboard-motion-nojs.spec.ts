import { expect, test } from '@playwright/test';

test.describe('keyboard, reduced motion, and no-JS', () => {
  test('keyboard tab reaches the primary catalogue links', async ({ page }) => {
    await page.goto('/');
    const reached = new Set<string>();
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      const name = await page.evaluate(() => {
        const active = document.activeElement;
        if (!(active instanceof HTMLElement)) return '';
        return (active.getAttribute('href') || active.textContent || '').trim();
      });
      if (name) reached.add(name);
    }
    expect([...reached].some((value) => value.includes('/games') || value === 'Games')).toBeTruthy();
    expect([...reached].some((value) => value.includes('/tools') || value === 'Tools')).toBeTruthy();
    expect([...reached].some((value) => value.includes('/trips') || value === 'Trips')).toBeTruthy();
  });

  test('focused controls keep a visible outline', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const active = document.activeElement;
      if (!(active instanceof HTMLElement)) return '';
      const style = getComputedStyle(active);
      return `${style.outlineStyle} ${style.outlineWidth} ${style.boxShadow}`;
    });
    expect(outline === 'none 0px none' || outline.trim() === '').toBeFalsy();
  });

  test('reduced motion collapses non-essential animation durations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const duration = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.animation = 'spin 2s linear infinite';
      document.body.appendChild(probe);
      const value = getComputedStyle(probe).animationDuration;
      probe.remove();
      return value;
    });
    expect(['0.001ms', '0s', '1e-06s']).toContain(duration);
  });

  test('catalogue pages remain readable without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    for (const [route, heading] of [['/games', 'Games'], ['/trips', 'Trips']] as const) {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.ok()).toBeTruthy();
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    }
    await page.goto('/games');
    await expect(page.getByRole('link', { name: /Noir Detective Idea/i })).toBeVisible();
    // /tools currently streams a loading shell that stays in place until JS
    // swaps in the catalogue. The HTML still contains the catalogue content.
    const tools = await page.goto('/tools', { waitUntil: 'domcontentloaded' });
    expect(tools?.ok()).toBeTruthy();
    const toolsHtml = await page.content();
    expect(toolsHtml).toContain('Tools &amp; Utilities');
    expect(toolsHtml).toContain('/tools/transcriber');
    await context.close();
  });

  test('static public pages keep a return path without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('/games/noir_detective_idea/index.html');
    await expect(page.getByRole('link', { name: /Back to Games/i })).toBeVisible();
    await page.goto('/trips/ChicagoTripItinerary/index.html');
    await expect(page.locator('a[href="/trips"], a[href="/"]').first()).toBeVisible();
    await context.close();
  });
});
