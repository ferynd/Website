// Tab-local recovery copy and unload protection for Transcriber. Run results
// and resume caches live only in this tab; they are not written to Firestore
// or durable browser storage. The UI must say that plainly, and the page
// must warn before a reload/navigation discards running or undownloaded work.

export const TAB_LOCAL_CACHE_NOTICE =
  'Completed chunks and the current transcript stay in this tab only. Reloading, closing, or leaving the page discards them. Download the transcript before you leave.';

export const UNDOWNLOADED_RESULT_NOTICE =
  'This transcript is not saved after this tab closes. Download it now if you want to keep it.';

export const LEAVE_PAGE_CONFIRM_MESSAGE =
  'This transcript or run stays in this tab only. Leave this page and discard it?';

export const TRANSCRIBER_LEAVE_GUARD_KEY = 'transcriberLeaveGuard';

export interface UnloadProtectionInput {
  running: boolean;
  hasTranscript: boolean;
  downloaded: boolean;
}

/** True when leaving the page would lose a running job or an undownloaded result. */
export function shouldProtectUnload(input: UnloadProtectionInput): boolean {
  if (input.running) return true;
  return input.hasTranscript && !input.downloaded;
}

/** Restoring suppressed phrases changes the cleaned transcript, so a prior download is stale. */
export function downloadedAfterTranscriptEdit(downloaded: boolean, transcriptChanged: boolean): boolean {
  return transcriptChanged ? false : downloaded;
}

export interface InAppNavigationInput {
  protect: boolean;
  currentUrl: string;
  nextUrl: string;
  modifierClick?: boolean;
  newTab?: boolean;
  download?: boolean;
}

/**
 * True when an in-app link click would unmount Transcriber and discard
 * tab-local work. Same-page hash changes, downloads, new tabs, and
 * cross-origin navigations (handled by beforeunload) are left alone.
 */
export function shouldConfirmInAppNavigation(input: InAppNavigationInput): boolean {
  if (!input.protect) return false;
  if (input.modifierClick || input.newTab || input.download) return false;
  try {
    const current = new URL(input.currentUrl);
    const next = new URL(input.nextUrl, input.currentUrl);
    if (next.origin !== current.origin) return false;
    return next.pathname !== current.pathname || next.search !== current.search;
  } catch {
    return false;
  }
}

export function buildRecoveryDownloadName(kind: 'raw' | 'cleaned' | 'recovery', stamp: string): string {
  return `transcript-${kind}-${stamp}.txt`;
}
