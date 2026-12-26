import { reviewsComplete } from './collaborationWrites';
import type { DateNightCoupleDoc, DateNightRoll, DateNightSettings } from './types';

export type PendingPointerSnap = {
  exists: () => boolean;
  data: () => unknown;
  id?: string;
};

export type PendingPointerTx<Ref> = {
  get: (ref: Ref) => Promise<PendingPointerSnap>;
  update: (ref: Ref, data: Record<string, unknown>) => unknown;
  delete: (ref: Ref) => unknown;
  set: (ref: Ref, data: Record<string, unknown>, options?: { merge?: boolean }) => unknown;
};

export function pendingPointerMatches(settingsData: unknown, rollId: string): boolean {
  return (settingsData as DateNightSettings | undefined)?.pendingRollId === rollId;
}

async function readRollAndSettings<Ref>(
  tx: PendingPointerTx<Ref>,
  rollRef: Ref,
  settingsRef: Ref,
): Promise<{ rollSnap: PendingPointerSnap; settingsSnap: PendingPointerSnap }> {
  const rollSnap = await tx.get(rollRef);
  const settingsSnap = await tx.get(settingsRef);
  return { rollSnap, settingsSnap };
}

function clearPendingPointerIfMatch<Ref>(
  tx: PendingPointerTx<Ref>,
  settingsRef: Ref,
  settingsSnap: PendingPointerSnap,
  rollId: string,
  stamp: unknown,
): void {
  if (!pendingPointerMatches(settingsSnap.data(), rollId)) return;
  tx.set(settingsRef, { pendingRollId: null, updatedAt: stamp }, { merge: true });
}

/** Archive a pending roll and clear the singleton pointer in one read-before-write transaction. */
export async function archivePendingRollInTransaction<Ref>(
  tx: PendingPointerTx<Ref>,
  rollRef: Ref,
  settingsRef: Ref,
  rollId: string,
  stamp: unknown,
): Promise<void> {
  const { rollSnap, settingsSnap } = await readRollAndSettings(tx, rollRef, settingsRef);
  if (!rollSnap.exists()) throw new Error('That pending date no longer exists.');
  tx.update(rollRef, { status: 'archived-no-review', updatedAt: stamp });
  clearPendingPointerIfMatch(tx, settingsRef, settingsSnap, rollId, stamp);
}

/** Delete a roll and clear the singleton pointer when it still names that roll. */
export async function deleteRollInTransaction<Ref>(
  tx: PendingPointerTx<Ref>,
  rollRef: Ref,
  settingsRef: Ref,
  rollId: string,
  stamp: unknown,
): Promise<void> {
  const { settingsSnap } = await readRollAndSettings(tx, rollRef, settingsRef);
  tx.delete(rollRef);
  clearPendingPointerIfMatch(tx, settingsRef, settingsSnap, rollId, stamp);
}

/** Complete a reviewed roll and clear the singleton pointer in one read-before-write transaction. */
export async function completePendingRollInTransaction<Ref>(
  tx: PendingPointerTx<Ref>,
  refs: { roll: Ref; settings: Ref; couple: Ref },
  rollId: string,
  fallbackCouple: DateNightCoupleDoc | null,
  stamp: unknown,
): Promise<void> {
  const coupleSnap = await tx.get(refs.couple);
  const rollSnap = await tx.get(refs.roll);
  const settingsSnap = await tx.get(refs.settings);
  const liveCouple = coupleSnap.exists() ? (coupleSnap.data() as DateNightCoupleDoc) : fallbackCouple;
  if (!rollSnap.exists()) throw new Error('That date no longer exists.');
  const liveRoll = { id: rollSnap.id ?? rollId, ...(rollSnap.data() as Omit<DateNightRoll, 'id'>) };
  if (!reviewsComplete(liveRoll, liveCouple?.participantUids)) {
    throw new Error('Both participants must save their own reviews before completing this date.');
  }
  tx.update(refs.roll, { status: 'completed', updatedAt: stamp });
  clearPendingPointerIfMatch(tx, refs.settings, settingsSnap, rollId, stamp);
}
