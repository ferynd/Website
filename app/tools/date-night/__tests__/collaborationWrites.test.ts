import { describe, expect, it } from 'vitest';
import {
  decisionStats,
  mergeParticipant,
  pendingRolls,
  requiredReviewUids,
  reviewSlotForUid,
  reviewsComplete,
} from '../lib/collaborationWrites';
import type { DateNightRoll } from '../lib/types';

const roll = (overrides: Partial<DateNightRoll>): DateNightRoll => ({
  id: 'roll-1',
  status: 'pending-review',
  date: { id: 'd1', name: 'Picnic', rarity: 'common' },
  modifiers: [],
  reviews: {},
  photos: [],
  vetoCount: 0,
  ...overrides,
});

describe('Date Night collaboration writes', () => {
  it('binds review slots to the first two participant UIDs', () => {
    expect(reviewSlotForUid(['uid-a', 'uid-b', 'uid-c'], 'uid-a')).toBe('a');
    expect(reviewSlotForUid(['uid-a', 'uid-b'], 'uid-b')).toBe('b');
    expect(reviewSlotForUid(['uid-a', 'uid-b'], 'uid-c')).toBeNull();
    expect(requiredReviewUids(['uid-a', 'uid-b', 'uid-c'])).toEqual(['uid-a', 'uid-b']);
  });

  it('requires distinct participant reviews before completion', () => {
    const complete = roll({
      reviewsByUid: {
        'uid-a': { score: 8, submittedAt: 't', authorUid: 'uid-a' },
        'uid-b': { score: 7, submittedAt: 't', authorUid: 'uid-b' },
      },
    });
    expect(reviewsComplete(complete, ['uid-a', 'uid-b'])).toBe(true);
    expect(reviewsComplete(roll({
      reviews: {
        a: { score: 8, submittedAt: 't', authorUid: 'uid-a' },
        b: { score: 7, submittedAt: 't', authorUid: 'uid-a' },
      },
    }), ['uid-a', 'uid-b'])).toBe(false);
  });

  it('merges participants from the latest couple snapshot without dropping UIDs', () => {
    const merged = mergeParticipant(
      { participantUids: ['uid-a'], displayNames: { 'uid-a': 'Ada' } },
      'uid-b',
      'Bea',
    );
    expect(merged.participantUids).toEqual(['uid-a', 'uid-b']);
    expect(merged.displayNames).toEqual({ 'uid-a': 'Ada', 'uid-b': 'Bea' });
    expect(() => mergeParticipant(null, ' ', 'Name')).toThrow(/UID/);
    expect(() => mergeParticipant(null, 'uid-a', ' ')).toThrow(/Display name/);
  });

  it('computes accept rate from accepted and vetoed decisions', () => {
    const stats = decisionStats([
      { status: 'completed' },
      { status: 'pending-review' },
      { status: 'vetoed' },
      { status: 'archived-no-review' },
    ]);
    expect(stats).toEqual({ accepted: 3, vetoed: 1, completed: 1, acceptRate: 75 });
    expect(pendingRolls([
      roll({ id: 'p1' }),
      roll({ id: 'v1', status: 'vetoed' }),
    ]).map((row) => row.id)).toEqual(['p1']);
  });
});
