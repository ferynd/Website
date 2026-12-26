import { describe, expect, it } from 'vitest';
import { fallbackPlannerId, reconcileSelectedPlannerId } from '../selectedPlanner';

describe('reconcileSelectedPlannerId', () => {
  it('replaces a remembered planner that is no longer accessible', () => {
    expect(reconcileSelectedPlannerId({
      currentId: 'deleted-planner',
      accessibleIds: ['planner-a', 'planner-b'],
    })).toBe('planner-a');
  });

  it('clears the selection when no accessible planner remains', () => {
    expect(reconcileSelectedPlannerId({
      currentId: 'deleted-planner',
      accessibleIds: [],
    })).toBeNull();
  });

  it('keeps an accessible remembered planner and a just-created planner', () => {
    expect(reconcileSelectedPlannerId({
      currentId: 'planner-b',
      accessibleIds: ['planner-a', 'planner-b'],
    })).toBe('planner-b');
    expect(reconcileSelectedPlannerId({
      currentId: 'fresh-planner',
      accessibleIds: ['planner-a'],
      keepUnconfirmedId: 'fresh-planner',
    })).toBe('fresh-planner');
  });

  it('falls back to another accessible planner after a document becomes unavailable', () => {
    expect(fallbackPlannerId('planner-a', ['planner-a', 'planner-b'])).toBe('planner-b');
    expect(fallbackPlannerId('planner-a', ['planner-a'])).toBeNull();
  });
});
