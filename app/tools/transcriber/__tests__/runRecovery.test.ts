import { describe, expect, it } from 'vitest';
import {
  declinedPopStateRestoreUrl,
  downloadClearsFullTranscriptProtection,
  downloadedAfterTranscriptEdit,
  LEAVE_PAGE_CONFIRM_MESSAGE,
  shouldConfirmHistoryTraverse,
  shouldConfirmInAppNavigation,
  shouldProtectUnload,
  shouldStepBackAfterAcceptedPopState,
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

  it('warns when a cancelled or failed run still has resumable chunks', () => {
    expect(
      shouldProtectUnload({
        running: false,
        hasTranscript: false,
        downloaded: false,
        hasRecoverableWork: true,
      }),
    ).toBe(true);
    expect(
      shouldProtectUnload({
        running: false,
        hasTranscript: false,
        downloaded: false,
        hasRecoverableWork: false,
      }),
    ).toBe(false);
  });

  it('keeps full-transcript protection after a filtered-only download', () => {
    expect(downloadClearsFullTranscriptProtection('raw')).toBe(true);
    expect(downloadClearsFullTranscriptProtection('cleaned')).toBe(true);
    expect(downloadClearsFullTranscriptProtection('argument')).toBe(false);
    expect(downloadClearsFullTranscriptProtection('debug')).toBe(false);
    const downloaded = downloadClearsFullTranscriptProtection('argument');
    expect(shouldProtectUnload({ running: false, hasTranscript: true, downloaded })).toBe(true);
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

  it('restores the protected Transcriber URL after a declined history-menu jump', () => {
    expect(
      declinedPopStateRestoreUrl(
        'https://example.test/tools/transcriber',
        'https://example.test/tools',
      ),
    ).toBe('https://example.test/tools/transcriber');
    expect(
      declinedPopStateRestoreUrl(
        'https://example.test/tools/transcriber',
        'https://example.test/tools/transcriber',
      ),
    ).toBeNull();
  });

  it('confirms a history-menu jump that would leave Transcriber', () => {
    expect(
      shouldConfirmHistoryTraverse(
        'https://example.test/tools/transcriber',
        'https://example.test/tools',
      ),
    ).toBe(true);
    expect(
      shouldConfirmHistoryTraverse(
        'https://example.test/tools/transcriber',
        'https://example.test/tools/transcriber',
      ),
    ).toBe(false);
  });

  it('steps back only when an accepted popstate is still on the sentinel Transcriber entry', () => {
    expect(
      shouldStepBackAfterAcceptedPopState(
        'https://example.test/tools/transcriber',
        'https://example.test/tools/transcriber',
      ),
    ).toBe(true);
    expect(
      shouldStepBackAfterAcceptedPopState(
        'https://example.test/tools/transcriber',
        'https://example.test/tools',
      ),
    ).toBe(false);
  });
});
