import type { DateNightCoupleDoc, DateNightReview, DateNightRoll } from './types';

export const REVIEW_SLOTS = ['a', 'b'] as const;
export type ReviewSlot = (typeof REVIEW_SLOTS)[number];

export function requiredReviewUids(participantUids: string[] | undefined): string[] {
  return (participantUids ?? []).filter((uid) => uid.trim().length > 0).slice(0, 2);
}

export function reviewSlotForUid(
  participantUids: string[] | undefined,
  uid: string | undefined,
): ReviewSlot | null {
  if (!uid) return null;
  const required = requiredReviewUids(participantUids);
  const index = required.indexOf(uid);
  if (index === 0) return 'a';
  if (index === 1) return 'b';
  return null;
}

export function reviewForSlot(
  roll: Pick<DateNightRoll, 'reviews' | 'reviewsByUid'>,
  slot: ReviewSlot,
  participantUids: string[] | undefined,
): DateNightReview | undefined {
  const uid = requiredReviewUids(participantUids)[slot === 'a' ? 0 : 1];
  if (uid && roll.reviewsByUid?.[uid]) return roll.reviewsByUid[uid];
  return roll.reviews?.[slot];
}

export function reviewsComplete(
  roll: Pick<DateNightRoll, 'reviews' | 'reviewsByUid'>,
  participantUids: string[] | undefined,
): boolean {
  const required = requiredReviewUids(participantUids);
  if (required.length < 2) {
    return Boolean(reviewForSlot(roll, 'a', participantUids) && reviewForSlot(roll, 'b', participantUids));
  }
  return required.every((uid, index) => {
    const slot: ReviewSlot = index === 0 ? 'a' : 'b';
    const review = reviewForSlot(roll, slot, participantUids);
    return Boolean(review && (!review.authorUid || review.authorUid === uid));
  });
}

export function mergeParticipant(
  couple: Pick<DateNightCoupleDoc, 'participantUids' | 'displayNames'> | null,
  uid: string,
  displayName: string,
): { participantUids: string[]; displayNames: Record<string, string> } {
  const trimmedUid = uid.trim();
  const trimmedName = displayName.trim();
  if (!trimmedUid) throw new Error('Participant UID is required.');
  if (!trimmedName) throw new Error('Display name is required.');
  const currentUids = couple?.participantUids ?? [];
  const participantUids = currentUids.includes(trimmedUid) ? currentUids : [...currentUids, trimmedUid];
  return {
    participantUids,
    displayNames: {
      ...(couple?.displayNames ?? {}),
      [trimmedUid]: trimmedName,
    },
  };
}

export function isAcceptedDecision(roll: Pick<DateNightRoll, 'status'>): boolean {
  return roll.status !== 'vetoed';
}

export function pendingRolls(rolls: DateNightRoll[]): DateNightRoll[] {
  return rolls.filter((roll) => roll.status === 'pending-review');
}

export function decisionStats(rolls: Array<Pick<DateNightRoll, 'status'>>): {
  accepted: number;
  vetoed: number;
  completed: number;
  acceptRate: number;
} {
  const vetoed = rolls.filter((roll) => roll.status === 'vetoed').length;
  const accepted = rolls.filter((roll) => isAcceptedDecision(roll)).length;
  const completed = rolls.filter((roll) => roll.status === 'completed').length;
  const decisions = accepted + vetoed;
  return {
    accepted,
    vetoed,
    completed,
    acceptRate: decisions ? Math.round((accepted / decisions) * 100) : 0,
  };
}

export function nextCounterValue(current: unknown): number {
  const value = typeof current === 'number' && Number.isFinite(current) ? current : 0;
  return value + 1;
}
