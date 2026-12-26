import { describe, expect, it } from 'vitest';
import {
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

  it('states that caches and transcripts are tab-local', () => {
    expect(TAB_LOCAL_CACHE_NOTICE).toMatch(/this tab only/);
    expect(TAB_LOCAL_CACHE_NOTICE).toMatch(/Reloading/);
    expect(UNDOWNLOADED_RESULT_NOTICE).toMatch(/not saved after this tab closes/);
  });
});
