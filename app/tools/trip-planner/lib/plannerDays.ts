import type { Planner, PlannerDay } from './types';
import { addCalendarDays, compareCalendarDates } from './zonedTime';

export const enumeratePlannerDays = (
  startDate: string,
  endDate: string,
): { dayOrder: string[]; days: Record<string, PlannerDay> } => {
  if (compareCalendarDates(startDate, endDate) > 0) {
    throw new Error('Start date must be before end date');
  }
  const dayOrder: string[] = [];
  const days: Record<string, PlannerDay> = {};
  let cursor = startDate;
  while (compareCalendarDates(cursor, endDate) <= 0) {
    dayOrder.push(cursor);
    days[cursor] = { id: cursor, date: cursor };
    cursor = addCalendarDays(cursor, 1);
    if (dayOrder.length > 366) {
      throw new Error('Planner date range cannot exceed 366 days');
    }
  }
  return { dayOrder, days };
};

export const derivePlannerDays = (planner: Planner): { dayOrder: string[]; days: Record<string, PlannerDay> } => {
  if (planner.dayOrder?.length && planner.days && Object.keys(planner.days).length > 0) {
    return { dayOrder: planner.dayOrder, days: planner.days };
  }
  if (planner.startDate && planner.endDate) {
    try {
      return enumeratePlannerDays(planner.startDate.slice(0, 10), planner.endDate.slice(0, 10));
    } catch {
      // Fall through to any stored partial day map.
    }
  }
  return {
    dayOrder: planner.dayOrder ?? [],
    days: planner.days ?? {},
  };
};
