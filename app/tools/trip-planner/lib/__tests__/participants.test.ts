import { describe, expect, it } from 'vitest';
import {
  addPlannerParticipant,
  PartialPlannerWriteError,
  removePlannerParticipant,
  renamePlannerParticipant,
} from '../participants';

describe('Trip Planner participant transactions', () => {
  it('adds onto the latest participant list and keeps UIDs aligned', () => {
    const next = addPlannerParticipant(
      [{ uid: 'a', displayName: 'Ada', role: 'editor' }],
      ['a'],
      { uid: 'b', displayName: 'Bea', role: 'viewer' },
    );
    expect(next.participants.map((row) => row.uid)).toEqual(['a', 'b']);
    expect(next.participantUids).toEqual(['a', 'b']);
  });

  it('seeds a missing participants array from participantUids before adding', () => {
    const next = addPlannerParticipant(
      undefined,
      ['owner'],
      { uid: 'guest', displayName: 'Guest', role: 'viewer' },
      'owner',
    );
    expect(next.participants.map((row) => row.uid)).toEqual(['owner', 'guest']);
    expect(next.participantUids).toEqual(['owner', 'guest']);
  });

  it('renames from the server list and refuses a missing participant', () => {
    expect(renamePlannerParticipant(
      [{ uid: 'a', displayName: 'Ada', role: 'editor' }],
      'a',
      'Ada Lovelace',
    )[0].displayName).toBe('Ada Lovelace');
    expect(() => renamePlannerParticipant([], 'missing', 'Name')).toThrow(/no longer/);
  });

  it('removes a participant from both arrays and protects the owner', () => {
    const next = removePlannerParticipant(
      [
        { uid: 'owner', displayName: 'Owner', role: 'editor' },
        { uid: 'guest', displayName: 'Guest', role: 'viewer' },
      ],
      ['owner', 'guest'],
      'guest',
      'owner',
    );
    expect(next.participantUids).toEqual(['owner']);
    expect(() => removePlannerParticipant([], ['owner'], 'owner', 'owner')).toThrow(/owner/);
  });

  it('describes changelog failure after a committed planner mutation', () => {
    const error = new PartialPlannerWriteError('Event', new Error('offline'));
    expect(error.committed).toBe(true);
    expect(error.message).toMatch(/changelog/);
  });
});
