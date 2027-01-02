export const reconcileSelectedPlannerId = ({
  currentId,
  accessibleIds,
  keepUnconfirmedId,
  preferredId,
}: {
  currentId: string | null;
  accessibleIds: readonly string[];
  keepUnconfirmedId?: string | null;
  preferredId?: string | null;
}): string | null => {
  if (preferredId && accessibleIds.includes(preferredId)) {
    return preferredId;
  }
  if (currentId && accessibleIds.includes(currentId)) {
    return currentId;
  }
  if (
    keepUnconfirmedId
    && currentId === keepUnconfirmedId
    && !accessibleIds.includes(keepUnconfirmedId)
  ) {
    return keepUnconfirmedId;
  }
  return accessibleIds[0] ?? null;
};

export const fallbackPlannerId = (
  unavailableId: string | null,
  accessibleIds: readonly string[],
): string | null => accessibleIds.find((id) => id !== unavailableId) ?? null;
