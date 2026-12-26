import { describe, expect, it } from 'vitest';
import {
  archivePendingRollInTransaction,
  completePendingRollInTransaction,
  deleteRollInTransaction,
  type PendingPointerTx,
} from '../lib/pendingPointer';
import type { DateNightCoupleDoc, DateNightRoll } from '../lib/types';

type MemoryDoc = Record<string, unknown> | null;

function createMemoryTx(initial: Record<string, MemoryDoc>) {
  const docs: Record<string, MemoryDoc> = { ...initial };
  const ops: string[] = [];
  let wrote = false;

  const assertReadBeforeWrite = () => {
    if (wrote) {
      throw new Error('Firestore transactions require all reads to be executed before all writes.');
    }
  };

  const tx: PendingPointerTx<string> = {
    async get(ref) {
      assertReadBeforeWrite();
      ops.push(`get:${ref}`);
      const data = docs[ref];
      return {
        id: ref,
        exists: () => data != null,
        data: () => data ?? undefined,
      };
    },
    update(ref, data) {
      wrote = true;
      ops.push(`update:${ref}`);
      docs[ref] = { ...(docs[ref] ?? {}), ...data };
    },
    delete(ref) {
      wrote = true;
      ops.push(`delete:${ref}`);
      docs[ref] = null;
    },
    set(ref, data, options) {
      wrote = true;
      ops.push(`set:${ref}`);
      docs[ref] = options?.merge ? { ...(docs[ref] ?? {}), ...data } : { ...data };
    },
  };

  return { tx, docs, ops };
}

const pendingRoll = (overrides: Partial<DateNightRoll> = {}): DateNightRoll => ({
  id: 'roll-1',
  status: 'pending-review',
  date: { id: 'd1', name: 'Picnic', rarity: 'common' },
  modifiers: [],
  reviews: {},
  photos: [],
  vetoCount: 0,
  ...overrides,
});

const couple: DateNightCoupleDoc = {
  participantUids: ['uid-a', 'uid-b'],
  displayNames: { 'uid-a': 'Ada', 'uid-b': 'Bea' },
};

function expectReadsBeforeWrites(ops: string[]) {
  const firstWrite = ops.findIndex((op) => !op.startsWith('get:'));
  expect(firstWrite).toBeGreaterThan(0);
  expect(ops.slice(firstWrite).every((op) => !op.startsWith('get:'))).toBe(true);
}

describe('Date Night pending pointer transactions', () => {
  it('archives a pending date, commits, and clears the pending pointer', async () => {
    const { tx, docs, ops } = createMemoryTx({
      'roll-1': pendingRoll(),
      settings: { pendingRollId: 'roll-1' },
    });

    await archivePendingRollInTransaction(tx, 'roll-1', 'settings', 'roll-1', 'stamp');

    expectReadsBeforeWrites(ops);
    expect(docs['roll-1']?.status).toBe('archived-no-review');
    expect(docs.settings?.pendingRollId).toBeNull();
  });

  it('deletes a pending date, commits, and clears the pending pointer', async () => {
    const { tx, docs, ops } = createMemoryTx({
      'roll-1': pendingRoll(),
      settings: { pendingRollId: 'roll-1' },
    });

    await deleteRollInTransaction(tx, 'roll-1', 'settings', 'roll-1', 'stamp');

    expectReadsBeforeWrites(ops);
    expect(docs['roll-1']).toBeNull();
    expect(docs.settings?.pendingRollId).toBeNull();
  });

  it('completes a reviewed pending date, commits, and clears the pending pointer', async () => {
    const { tx, docs, ops } = createMemoryTx({
      couple,
      'roll-1': pendingRoll({
        reviewsByUid: {
          'uid-a': { score: 8, submittedAt: 't', authorUid: 'uid-a' },
          'uid-b': { score: 7, submittedAt: 't', authorUid: 'uid-b' },
        },
      }),
      settings: { pendingRollId: 'roll-1' },
    });

    await completePendingRollInTransaction(
      tx,
      { roll: 'roll-1', settings: 'settings', couple: 'couple' },
      'roll-1',
      couple,
      'stamp',
    );

    expectReadsBeforeWrites(ops);
    expect(docs['roll-1']?.status).toBe('completed');
    expect(docs.settings?.pendingRollId).toBeNull();
  });

  it('rejects a read after a write the same way Firestore does', async () => {
    const { tx } = createMemoryTx({
      'roll-1': pendingRoll(),
      settings: { pendingRollId: 'roll-1' },
    });
    await tx.get('roll-1');
    tx.update('roll-1', { status: 'archived-no-review' });
    await expect(tx.get('settings')).rejects.toThrow(/all reads to be executed before all writes/);
  });
});
