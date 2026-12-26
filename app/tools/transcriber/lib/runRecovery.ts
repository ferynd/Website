// Tab-local recovery copy and unload protection for Transcriber. Run results
// and resume caches live only in this tab; they are not written to Firestore
// or durable browser storage. The UI must say that plainly, and the page
// must warn before a reload/navigation discards running or undownloaded work.

export const TAB_LOCAL_CACHE_NOTICE =
  'Completed chunks and the current transcript stay in this tab only. Reloading, closing, or leaving the page discards them. Download the transcript before you leave.';

export const UNDOWNLOADED_RESULT_NOTICE =
  'This transcript is not saved after this tab closes. Download it now if you want to keep it.';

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

export function buildRecoveryDownloadName(kind: 'raw' | 'cleaned' | 'recovery', stamp: string): string {
  return `transcript-${kind}-${stamp}.txt`;
}
