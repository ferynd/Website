import { expect, test, type Page } from '@playwright/test';
import { signInWithForm } from '../helpers/auth';

function wavWithDuration(seconds: number, sampleRate = 8000): Buffer {
  const samples = sampleRate * seconds;
  const dataSize = samples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples; i++) {
    buffer.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 220 * i) / sampleRate) * 800), 44 + i * 2);
  }
  return buffer;
}

function tinyWav(): Buffer {
  return wavWithDuration(1);
}

async function openAdminTranscriber(page: Page) {
  await page.goto('/tools/transcriber');
  await signInWithForm(page, 'admin');
  await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
}

async function mockTranscriberApis(page: Page, transcribe: 'hang' | 'ok') {
  await page.route('**/api/transcriber/status', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        signedIn: true,
        emailVerified: true,
        transcribeKeyConfigured: true,
        correctionKeyConfigured: true,
      }),
    });
  });
  await page.route('**/api/transcriber/transcribe', async (route) => {
    if (transcribe === 'hang') {
      await new Promise((resolve) => setTimeout(resolve, 15_000));
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        mode: 'fallback',
        segments: [{ start: 0, end: 1, speaker: 'Speaker A', text: 'Hello there.' }],
        warnings: [],
      }),
    });
  });
}

test.describe('Transcriber recovery and preservation defaults', () => {
  test('default context is empty and silence/suppression stay off', async ({ page }) => {
    await openAdminTranscriber(page);
    await expect(page.getByText(/this tab only/i)).toBeVisible();
    await expect(page.locator('textarea[rows="3"]')).toHaveValue('');
    await expect(page.getByText(/does not assume speaker names, genders, or roles/i)).toBeVisible();

    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByLabel('Remove long silences')).not.toBeChecked();
    await expect(page.getByLabel('Suppress hallucinated filler')).not.toBeChecked();
  });

  test('cancel stops a mocked in-flight run and keeps resume-safe recovery copy', async ({ page }) => {
    await mockTranscriberApis(page, 'hang');
    await openAdminTranscriber(page);
    await page.getByLabel(/Skip cleanup/i).check();
    await page.getByRole('button', { name: 'Choose File' }).setInputFiles({
      name: 'clip.wav',
      mimeType: 'audio/wav',
      buffer: tinyWav(),
    });
    const transcribe = page.getByRole('button', { name: 'Transcribe' });
    await transcribe.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await transcribe.click();
    await expect(page.getByRole('button', { name: 'Cancel run' })).toBeVisible();
    await page.getByRole('button', { name: 'Cancel run' }).click();
    await expect(page.getByRole('heading', { name: 'Run cancelled' })).toBeVisible();
    await expect(page.getByText(/Resume to reuse any chunks that already finished/i)).toBeVisible();
  });

  test('a finished mocked transcript warns before unload until it is downloaded', async ({ page }) => {
    await mockTranscriberApis(page, 'ok');
    await openAdminTranscriber(page);
    await page.getByLabel(/Skip cleanup/i).check();
    await page.getByRole('button', { name: 'Choose File' }).setInputFiles({
      name: 'clip.wav',
      mimeType: 'audio/wav',
      buffer: tinyWav(),
    });
    const transcribe = page.getByRole('button', { name: 'Transcribe' });
    await transcribe.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await transcribe.click();
    await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(/not saved after this tab closes/i)).toBeVisible();

    const unloadWhileUndownloaded = await page.evaluate(() => {
      const event = new Event('beforeunload', { cancelable: true }) as BeforeUnloadEvent;
      window.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(unloadWhileUndownloaded).toBe(true);

    await page.getByRole('button', { name: 'Download .txt' }).first().click();
    await expect(page.getByText(/not saved after this tab closes/i)).toHaveCount(0);

    const unloadAfterDownload = await page.evaluate(() => {
      const event = new Event('beforeunload', { cancelable: true }) as BeforeUnloadEvent;
      window.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(unloadAfterDownload).toBe(false);
  });

  test('an argument-relevant download keeps unload protection for the full transcript', async ({ page }) => {
    await mockTranscriberApis(page, 'ok');
    await page.route('**/api/transcriber/classify', async (route) => {
      const body = route.request().postDataJSON() as { blocks?: Array<{ id: string }> };
      const classifications = (body.blocks ?? []).map((block) => ({
        blockId: block.id,
        tag: 'argument_conflict',
        confidence: 0.95,
      }));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ classifications }),
      });
    });
    await page.route('**/api/transcriber/correct', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ patches: [] }),
      });
    });
    await page.route('**/api/transcriber/speaker-repair', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ patches: [] }),
      });
    });
    await openAdminTranscriber(page);
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: 'Argument tagging' }).click();
    await page.getByLabel('Classify argument content').check();
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await page.getByRole('button', { name: 'Choose File' }).setInputFiles({
      name: 'clip.wav',
      mimeType: 'audio/wav',
      buffer: tinyWav(),
    });
    const transcribe = page.getByRole('button', { name: 'Transcribe' });
    await transcribe.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await transcribe.click();
    await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible({ timeout: 20_000 });
    await page.getByRole('button', { name: 'Argument-relevant transcript' }).click();
    await page.getByRole('button', { name: 'Download .txt' }).last().click();
    await expect(page.getByText(/not saved after this tab closes/i)).toBeVisible();

    const unloadAfterFilteredDownload = await page.evaluate(() => {
      const event = new Event('beforeunload', { cancelable: true }) as BeforeUnloadEvent;
      window.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(unloadAfterFilteredDownload).toBe(true);

    await page.getByRole('button', { name: 'Download .txt' }).first().click();
    await expect(page.getByText(/not saved after this tab closes/i)).toHaveCount(0);
  });

  test('in-app Tools navigation asks before discarding an undownloaded transcript', async ({ page }) => {
    await mockTranscriberApis(page, 'ok');
    await openAdminTranscriber(page);
    await page.getByLabel(/Skip cleanup/i).check();
    await page.getByRole('button', { name: 'Choose File' }).setInputFiles({
      name: 'clip.wav',
      mimeType: 'audio/wav',
      buffer: tinyWav(),
    });
    const transcribe = page.getByRole('button', { name: 'Transcribe' });
    await transcribe.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await transcribe.click();
    await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible({ timeout: 20_000 });

    const openTools = async () => {
      const menu = page.getByRole('button', { name: 'Toggle menu' });
      if (await menu.isVisible()) {
        if ((await menu.getAttribute('aria-expanded')) !== 'true') {
          await menu.click();
        }
        await expect(menu).toHaveAttribute('aria-expanded', 'true');
      }
      await page.getByRole('link', { name: 'Tools', exact: true }).click();
    };

    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      await dialog.dismiss();
    });
    await openTools();
    await expect(page).toHaveURL(/\/tools\/transcriber/);
    await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible();

    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      await dialog.accept();
    });
    await openTools();
    await expect(page).toHaveURL(/\/tools\/?$/);
  });

  test('declining a history-menu jump keeps the undownloaded transcript on Transcriber', async ({ page }) => {
    await mockTranscriberApis(page, 'ok');
    await openAdminTranscriber(page);

    const openNavLink = async (name: string) => {
      const menu = page.getByRole('button', { name: 'Toggle menu' });
      if (await menu.isVisible()) {
        if ((await menu.getAttribute('aria-expanded')) !== 'true') {
          await menu.click();
        }
        await expect(menu).toHaveAttribute('aria-expanded', 'true');
      }
      await page.getByRole('link', { name, exact: true }).click();
    };

    // Same-document stack: Transcriber -> Tools -> Transcriber, then the sentinel.
    await openNavLink('Tools');
    await expect(page).toHaveURL(/\/tools\/?$/);
    await page.getByRole('link', { name: /Transcriber/ }).click();
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();

    await page.getByLabel(/Skip cleanup/i).check();
    await page.getByRole('button', { name: 'Choose File' }).setInputFiles({
      name: 'clip.wav',
      mimeType: 'audio/wav',
      buffer: tinyWav(),
    });
    const transcribe = page.getByRole('button', { name: 'Transcribe' });
    await transcribe.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await transcribe.click();
    await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible({ timeout: 20_000 });
    await expect
      .poll(async () => page.evaluate(() => Boolean(window.history.state?.transcriberLeaveGuard)))
      .toBe(true);

    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      await dialog.dismiss();
    });
    // Skip the sentinel entry the same way a Back-history menu jump would.
    await page.evaluate(() => window.history.go(-2));
    await expect(page).toHaveURL(/\/tools\/transcriber/);
    await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible();
  });

  test('accepting Back leaves Transcriber after a single confirmation', async ({ page }) => {
    await mockTranscriberApis(page, 'ok');
    await openAdminTranscriber(page);

    const openNavLink = async (name: string) => {
      const menu = page.getByRole('button', { name: 'Toggle menu' });
      if (await menu.isVisible()) {
        if ((await menu.getAttribute('aria-expanded')) !== 'true') {
          await menu.click();
        }
        await expect(menu).toHaveAttribute('aria-expanded', 'true');
      }
      await page.getByRole('link', { name, exact: true }).click();
    };

    await openNavLink('Tools');
    await expect(page).toHaveURL(/\/tools\/?$/);
    await page.getByRole('link', { name: /Transcriber/ }).click();
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();

    await page.getByLabel(/Skip cleanup/i).check();
    await page.getByRole('button', { name: 'Choose File' }).setInputFiles({
      name: 'clip.wav',
      mimeType: 'audio/wav',
      buffer: tinyWav(),
    });
    const transcribe = page.getByRole('button', { name: 'Transcribe' });
    await transcribe.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await transcribe.click();
    await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible({ timeout: 20_000 });
    await expect
      .poll(async () => page.evaluate(() => Boolean(window.history.state?.transcriberLeaveGuard)))
      .toBe(true);

    let confirms = 0;
    page.on('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      confirms += 1;
      await dialog.accept();
    });
    await page.goBack();
    await expect(page).toHaveURL(/\/tools\/?$/);
    expect(confirms).toBe(1);
  });

  test('cancelling after a completed chunk still warns before unload', async ({ page }) => {
    let transcribeCalls = 0;
    await page.route('**/api/transcriber/status', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          signedIn: true,
          emailVerified: true,
          transcribeKeyConfigured: true,
          correctionKeyConfigured: true,
        }),
      });
    });
    await page.route('**/api/transcriber/transcribe', async (route) => {
      transcribeCalls += 1;
      if (transcribeCalls === 1) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            mode: 'fallback',
            segments: [{ start: 0, end: 1, speaker: 'Speaker A', text: 'Hello there.' }],
            warnings: [],
          }),
        });
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 20_000));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          mode: 'fallback',
          segments: [{ start: 0, end: 1, speaker: 'Speaker A', text: 'Later chunk.' }],
          warnings: [],
        }),
      });
    });

    await openAdminTranscriber(page);
    await page.getByLabel(/Skip cleanup/i).check();
    await page.getByRole('button', { name: 'Choose File' }).setInputFiles({
      name: 'long-clip.wav',
      mimeType: 'audio/wav',
      buffer: wavWithDuration(21 * 60),
    });
    const transcribe = page.getByRole('button', { name: 'Transcribe' });
    await transcribe.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await transcribe.click();
    await expect(page.getByText(/Transcribing chunks — 1 of \d+ done/)).toBeVisible({ timeout: 60_000 });
    await page.getByRole('button', { name: 'Cancel run' }).click();
    await expect(page.getByRole('heading', { name: 'Run cancelled' })).toBeVisible();
    await expect(page.getByText(/already succeeded and are saved/i)).toBeVisible();

    const unloadWhileResumable = await page.evaluate(() => {
      const event = new Event('beforeunload', { cancelable: true }) as BeforeUnloadEvent;
      window.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(unloadWhileResumable).toBe(true);
  });
});
