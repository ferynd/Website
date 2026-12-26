import { SELECTED_PLANNER_STORAGE_PREFIX } from './config';

const storageKey = (uid: string) => `${SELECTED_PLANNER_STORAGE_PREFIX}${uid}`;

export const readSelectedPlannerId = (uid: string | null | undefined): string | null => {
  if (!uid || typeof window === 'undefined') return null;
  try {
    const value = window.localStorage.getItem(storageKey(uid));
    return value && value.trim() ? value : null;
  } catch {
    return null;
  }
};

export const writeSelectedPlannerId = (uid: string | null | undefined, plannerId: string | null): void => {
  if (!uid || typeof window === 'undefined') return;
  try {
    if (!plannerId) {
      window.localStorage.removeItem(storageKey(uid));
      return;
    }
    window.localStorage.setItem(storageKey(uid), plannerId);
  } catch {
    // Ignore quota or private-mode failures; selection stays in memory.
  }
};
