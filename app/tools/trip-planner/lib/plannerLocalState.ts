export interface PlannerLocalState {
  activeDayId: string | null;
  addModalOpen: boolean;
  modalDayId: string | null;
  editingEventId: string | null;
  prefillIdeaId: string | null;
  showSettingsPanel: boolean;
  showAuditLog: boolean;
}

export const emptyPlannerLocalState = (): PlannerLocalState => ({
  activeDayId: null,
  addModalOpen: false,
  modalDayId: null,
  editingEventId: null,
  prefillIdeaId: null,
  showSettingsPanel: false,
  showAuditLog: false,
});

export const resetPlannerLocalState = (dayIds: string[]): PlannerLocalState => ({
  ...emptyPlannerLocalState(),
  activeDayId: dayIds[0] ?? null,
});

export const reconcilePlannerLocalState = (
  previousPlannerId: string | null,
  nextPlannerId: string | null,
  nextDayIds: string[],
  current: PlannerLocalState,
): PlannerLocalState => {
  if (!nextPlannerId) {
    return emptyPlannerLocalState();
  }
  if (previousPlannerId !== nextPlannerId) {
    return resetPlannerLocalState(nextDayIds);
  }
  if (current.activeDayId && nextDayIds.includes(current.activeDayId)) {
    const modalDayStillValid = !current.modalDayId || nextDayIds.includes(current.modalDayId);
    if (modalDayStillValid) {
      return current;
    }
  }
  return {
    ...current,
    activeDayId: current.activeDayId && nextDayIds.includes(current.activeDayId)
      ? current.activeDayId
      : nextDayIds[0] ?? null,
    addModalOpen: false,
    modalDayId: null,
    editingEventId: null,
    prefillIdeaId: null,
  };
};

export const writeTargetsCurrentPlanner = (
  activePlannerId: string | null,
  intendedPlannerId: string | null,
): boolean => Boolean(activePlannerId && intendedPlannerId && activePlannerId === intendedPlannerId);

export const plannerMatchesActiveId = <T extends { id: string }>(
  planner: T | null | undefined,
  activePlannerId: string | null,
): planner is T => Boolean(planner && activePlannerId && planner.id === activePlannerId);

export const reusePendingCreateEvents = <T extends { id?: string; groupId?: string }>(
  pending: T[] | null,
  derived: T[],
): T[] => {
  if (!pending || pending.length !== derived.length) return derived;
  return derived.map((event, index) => ({
    ...event,
    id: pending[index].id ?? event.id,
    ...(pending[index].groupId ? { groupId: pending[index].groupId } : {}),
  }));
};
