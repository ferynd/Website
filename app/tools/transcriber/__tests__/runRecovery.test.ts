import { describe, expect, it } from 'vitest';
import {
  downloadedAfterTranscriptEdit,
  LEAVE_PAGE_CONFIRM_MESSAGE,
  shouldConfirmInAppNavigation,
  shouldProtectUnload,
  TAB_LOCAL_CACHE_NOTICE,
  UNDOWNLOADED_RESULT_NOTICE,
} from '../lib/runRecovery';

describe('unload and recovery protection', () => {
  it('warns while a run is in progress even before a transcript exists', () => {
    expect(shouldProtectUnload({ running: true, hasTranscript: false, downloaded: false })).toBe(true);
  });

  it('warns when a finished transcript has not been downloaded', () => {
    expect(shouldProtectUnload({ running: false, hasTranscript: true, downloaded: false })).toBe(true);
  });

  it('does not warn after the user downloaded the result and the run is idle', () => {
    expect(shouldProtectUnload({ running: false, hasTranscript: true, downloaded: true })).toBe(false);
  });

  it('treats a restored transcript as undownloaded again', () => {
    const downloaded = downloadedAfterTranscriptEdit(true, true);
    expect(downloaded).toBe(false);
    expect(shouldProtectUnload({ running: false, hasTranscript: true, downloaded })).toBe(true);
  });

  it('states that caches and transcripts are tab-local', () => {
    expect(TAB_LOCAL_CACHE_NOTICE).toMatch(/this tab only/);
    expect(TAB_LOCAL_CACHE_NOTICE).toMatch(/Reloading/);
    expect(UNDOWNLOADED_RESULT_NOTICE).toMatch(/not saved after this tab closes/);
    expect(LEAVE_PAGE_CONFIRM_MESSAGE).toMatch(/this tab only/);
  });

  it('asks before in-app navigation that would unmount the transcriber', () => {
    expect(
      shouldConfirmInAppNavigation({
        protect: true,
        currentUrl: 'https://example.test/tools/transcriber',
        nextUrl: 'https://example.test/tools',
      }),
    ).toBe(true);
    expect(
      shouldConfirmInAppNavigation({
        protect: true,
        currentUrl: 'https://example.test/tools/transcriber',
        nextUrl: 'https://example.test/',
      }),
    ).toBe(true);
  });

  it('does not intercept same-page, download, new-tab, or unprotected navigation', () => {
    expect(
      shouldConfirmInAppNavigation({
        protect: false,
        currentUrl: 'https://example.test/tools/transcriber',
        nextUrl: 'https://example.test/tools',
      }),
    ).toBe(false);
    expect(
      shouldConfirmInAppNavigation({
        protect: true,
        currentUrl: 'https://example.test/tools/transcriber',
        nextUrl: 'https://example.test/tools/transcriber#output',
      }),
    ).toBe(false);
    expect(
      shouldConfirmInAppNavigation({
        protect: true,
        currentUrl: 'https://example.test/tools/transcriber',
        nextUrl: 'https://example.test/tools',
        newTab: true,
      }),
    ).toBe(false);
    expect(
      shouldConfirmInAppNavigation({
        protect: true,
        currentUrl: 'https://example.test/tools/transcriber',
        nextUrl: 'https://example.test/tools',
        download: true,
      }),
    ).toBe(false);
  });
});
