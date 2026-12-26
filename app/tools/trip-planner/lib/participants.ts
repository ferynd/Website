import type { PlannerParticipant } from './types';

export function addPlannerParticipant(
  participants: PlannerParticipant[] | undefined,
  participantUids: string[] | undefined,
  participant: PlannerParticipant,
): { participants: PlannerParticipant[]; participantUids: string[] } {
  const current = participants ?? [];
  if (current.some((row) => row.uid === participant.uid)) {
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
