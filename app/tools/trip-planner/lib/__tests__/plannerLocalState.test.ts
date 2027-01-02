import { describe, expect, it } from 'vitest';
import {
  emptyPlannerLocalState,
  plannerMatchesActiveId,
  reconcilePlannerLocalState,
  reusePendingCreateEvents,
  resetPlannerLocalState,
  writeTargetsCurrentPlanner,
} from '../plannerLocalState';

describe('planner-local state isolation', () => {
  it('resets day, modal, and edit targeting when the planner identity changes', () => {
    const current = {
      ...resetPlannerLocalState(['2024-05-01', '2024-05-02']),
      activeDayId: '2024-05-02',
      addModalOpen: true,
      modalDayId: '2024-05-02',
      editingEventId: 'event-1',
      prefillIdeaId: 'idea-1',
      showSettingsPanel: true,
    };
    const next = reconcilePlannerLocalState('planner-a', 'planner-b', ['2024-06-10', '2024-06-11'], current);
    expect(next).toEqual({
      ...emptyPlannerLocalState(),
      activeDayId: '2024-06-10',
    });
  });

  it('falls back to the first valid day when the stored day is missing from the same planner', () => {
    const current = {
      ...resetPlannerLocalState(['day-a']),
      activeDayId: 'missing-day',
    };
    const next = reconcilePlannerLocalState('planner-a', 'planner-a', ['day-b', 'day-c'], current);
    expect(next.activeDayId).toBe('day-b');
    expect(next.addModalOpen).toBe(false);
  });

  it('refuses a write aimed at a planner that is no longer selected', () => {
    expect(writeTargetsCurrentPlanner('planner-b', 'planner-a')).toBe(false);
    expect(writeTargetsCurrentPlanner('planner-b', 'planner-b')).toBe(true);
  });

  it('hides a stale planner document after the selected planner changes', () => {
    expect(plannerMatchesActiveId({ id: 'planner-a' }, 'planner-b')).toBe(false);
    expect(plannerMatchesActiveId({ id: 'planner-b' }, 'planner-b')).toBe(true);
    expect(plannerMatchesActiveId(null, 'planner-b')).toBe(false);
  });

  it('reuses committed occurrence ids when a create is retried', () => {
    const pending = [
      { id: 'occ-1', groupId: 'series-1', title: 'Old' },
      { id: 'occ-2', groupId: 'series-1', title: 'Old' },
    ];
    const derived = [
      { id: 'new-1', groupId: 'series-2', title: 'Updated' },
      { id: 'new-2', groupId: 'series-2', title: 'Updated' },
    ];
    expect(reusePendingCreateEvents(pending, derived)).toEqual([
      { id: 'occ-1', groupId: 'series-1', title: 'Updated' },
      { id: 'occ-2', groupId: 'series-1', title: 'Updated' },
    ]);
    expect(reusePendingCreateEvents(pending, derived.slice(0, 1))).toEqual(derived.slice(0, 1));
  });
});
