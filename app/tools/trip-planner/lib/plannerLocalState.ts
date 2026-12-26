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
