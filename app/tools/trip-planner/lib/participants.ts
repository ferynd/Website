import type { PlannerParticipant } from './types';

const seedParticipants = (
  participants: PlannerParticipant[] | undefined,
  participantUids: string[] | undefined,
  ownerUid?: string,
): PlannerParticipant[] => {
  if (participants && participants.length > 0) {
    return participants;
  }
  return (participantUids ?? []).map((uid) => ({
    uid,
    displayName: uid === ownerUid ? 'Owner' : uid,
    role: uid === ownerUid ? 'owner' : 'editor',
  }));
};

export function addPlannerParticipant(
  participants: PlannerParticipant[] | undefined,
  participantUids: string[] | undefined,
  participant: PlannerParticipant,
  ownerUid?: string,
): { participants: PlannerParticipant[]; participantUids: string[] } {
  const current = seedParticipants(participants, participantUids, ownerUid);
  if (current.some((row) => row.uid === participant.uid) || (participantUids ?? []).includes(participant.uid)) {
    throw new Error('That participant is already on this planner.');
  }
  const nextParticipants = [...current, participant];
  const nextUids = [...new Set([...(participantUids ?? []), participant.uid])];
  return { participants: nextParticipants, participantUids: nextUids };
}

export function renamePlannerParticipant(
  participants: PlannerParticipant[] | undefined,
  uid: string,
  displayName: string,
): PlannerParticipant[] {
  const current = participants ?? [];
  if (!current.some((row) => row.uid === uid)) {
    throw new Error('That participant is no longer on this planner.');
  }
  return current.map((row) => (row.uid === uid ? { ...row, displayName } : row));
}

export function removePlannerParticipant(
  participants: PlannerParticipant[] | undefined,
  participantUids: string[] | undefined,
  uid: string,
  ownerUid: string | undefined,
): { participants: PlannerParticipant[]; participantUids: string[] } {
  if (ownerUid && uid === ownerUid) {
    throw new Error('The planner owner cannot be removed.');
  }
  const nextParticipants = (participants ?? []).filter((row) => row.uid !== uid);
  const nextUids = (participantUids ?? []).filter((value) => value !== uid);
  return { participants: nextParticipants, participantUids: nextUids };
}

export class PartialPlannerWriteError extends Error {
  readonly committed = true;

  constructor(action: string, cause: unknown) {
    const detail = cause instanceof Error ? cause.message : 'Unknown error';
    super(`${action} saved, but the changelog entry failed. Retrying the changelog is safe. ${detail}`);
    this.name = 'PartialPlannerWriteError';
  }
}
