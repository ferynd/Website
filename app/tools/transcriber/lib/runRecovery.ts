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
  /** Completed chunks/windows kept for Resume after a cancel or failure. */
  hasRecoverableWork?: boolean;
}

/** True when leaving the page would lose a running job, resumable chunks, or an undownloaded result. */
export function shouldProtectUnload(input: UnloadProtectionInput): boolean {
  if (input.running) return true;
  if (input.hasRecoverableWork) return true;
  return input.hasTranscript && !input.downloaded;
}

/** Restoring suppressed phrases changes the cleaned transcript, so a prior download is stale. */
export function downloadedAfterTranscriptEdit(downloaded: boolean, transcriptChanged: boolean): boolean {
  return transcriptChanged ? false : downloaded;
}

export type TranscriptDownloadKind = 'raw' | 'cleaned' | 'argument' | 'debug';

/**
 * Only a full raw or cleaned export keeps the complete tab-local transcript.
 * Argument-relevant and debug downloads omit turns, so they must not clear
 * unload or in-app navigation protection.
 */
export function downloadClearsFullTranscriptProtection(kind: TranscriptDownloadKind): boolean {
  return kind === 'raw' || kind === 'cleaned';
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

function sameDocumentUrl(left: string, right: string): boolean {
  try {
    const a = new URL(left);
    const b = new URL(right);
    return a.origin === b.origin && a.pathname === b.pathname && a.search === b.search;
  } catch {
    return left === right;
  }
}

/**
 * After a declined Back/history-menu traversal, restore the protected
 * Transcriber URL. `window.location` already describes the destination, so
 * the restore target must be the saved protected entry, not the current href.
 */
export function declinedPopStateRestoreUrl(protectedUrl: string, currentUrl: string): string | null {
  return sameDocumentUrl(protectedUrl, currentUrl) ? null : protectedUrl;
}

/**
 * Accepting a sentinel Back leaves the URL on Transcriber, so one more step
 * is required to actually leave. A history-menu jump has already landed on
 * the destination and must not step back again.
 */
export function shouldStepBackAfterAcceptedPopState(protectedUrl: string, currentUrl: string): boolean {
  return sameDocumentUrl(protectedUrl, currentUrl);
}

/**
 * History-menu traversals can skip the sentinel and land on another route.
 * Confirm those traversals before the destination URL is applied.
 */
export function shouldConfirmHistoryTraverse(protectedUrl: string, destinationUrl: string): boolean {
  return !sameDocumentUrl(protectedUrl, destinationUrl);
}
