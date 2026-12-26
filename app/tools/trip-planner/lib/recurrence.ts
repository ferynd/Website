import type { PlannerDay, PlannerEvent } from './types';
import {
  buildEventInstants,
  utcIsoToZonedParts,
  wallClockOnDate,
  overnightEndDate,
  zonedLocalToUtcIso,
} from './zonedTime';

export interface RecurrencePlanInput {
  dayId: string;
  dayOrder: string[];
  days: Record<string, PlannerDay>;
  startTime: string;
  endTime: string;
  timeZone: string;
  recurrence: { mode: 'none' } | { mode: 'daily-count'; count: number } | { mode: 'daily-until-end' };
}

export interface RecurrenceOccurrence {
  dayId: string;
  date: string;
  start: string;
  end: string;
}

export const expandDailyRecurrence = (input: RecurrencePlanInput): RecurrenceOccurrence[] => {
  const startIndex = input.dayOrder.findIndex((dayId) => dayId === input.dayId);
  if (startIndex < 0) {
    const day = input.days[input.dayId];
    if (!day) return [];
    const instants = buildEventInstants(day.date, input.startTime, input.endTime, input.timeZone);
    return [{ dayId: input.dayId, date: day.date, ...instants }];
  }

  const total =
    input.recurrence.mode === 'none'
      ? 1
      : input.recurrence.mode === 'daily-count'
        ? Math.max(1, input.recurrence.count)
        : input.dayOrder.length - startIndex;

  const occurrences: RecurrenceOccurrence[] = [];
  for (let offset = 0; offset < total; offset += 1) {
    const dayId = input.dayOrder[startIndex + offset];
    if (!dayId) break;
    const day = input.days[dayId];
    if (!day) continue;
    const instants = buildEventInstants(day.date, input.startTime, input.endTime, input.timeZone);
    occurrences.push({ dayId, date: day.date, ...instants });
  }
  return occurrences;
};

const SHARED_SERIES_FIELDS = [
  'title',
  'notes',
  'images',
  'timezone',
  'type',
  'travelMode',
  'companyName',
  'confirmationCode',
  'companyPhone',
  'address',
  'tags',
  'contact',
  'category',
] as const;

export interface SeriesEditInput {
  selected: PlannerEvent;
  series: PlannerEvent[];
  days: Record<string, PlannerDay>;
  patch: Partial<PlannerEvent>;
  timeZone: string;
}

export interface SeriesOccurrencePatch {
  eventId: string;
  patch: Partial<PlannerEvent>;
}

const wallTimesChanged = (selected: PlannerEvent, patch: Partial<PlannerEvent>, timeZone: string) => {
  if (!patch.start && !patch.end) return false;
  const nextStart = patch.start ?? selected.start;
  const nextEnd = patch.end ?? selected.end;
  const beforeStart = utcIsoToZonedParts(selected.start, timeZone);
  const beforeEnd = utcIsoToZonedParts(selected.end, timeZone);
  const afterStart = utcIsoToZonedParts(nextStart, timeZone);
  const afterEnd = utcIsoToZonedParts(nextEnd, timeZone);
  return beforeStart.time !== afterStart.time || beforeEnd.time !== afterEnd.time
    || beforeStart.date !== afterStart.date || beforeEnd.date !== afterEnd.date;
};

export const buildSeriesOccurrencePatches = ({
  selected,
  series,
  days,
  patch,
  timeZone,
}: SeriesEditInput): SeriesOccurrencePatch[] => {
  const attached = series.filter((event) => event.groupId && event.groupId === selected.groupId);
  const temporalChange = wallTimesChanged(selected, patch, timeZone);
  const nextStart = patch.start ?? selected.start;
  const nextEnd = patch.end ?? selected.end;
  const startParts = utcIsoToZonedParts(nextStart, timeZone);
  const endParts = utcIsoToZonedParts(nextEnd, timeZone);

  return attached.map((occurrence) => {
    const nextPatch: Partial<PlannerEvent> = {};
    for (const field of SHARED_SERIES_FIELDS) {
      if (field in patch) {
        (nextPatch as Record<string, unknown>)[field] = (patch as Record<string, unknown>)[field];
      }
    }
    if (temporalChange) {
      const day = days[occurrence.dayId];
      const occurrenceDate = day?.date ?? utcIsoToZonedParts(occurrence.start, timeZone).date;
      const start = zonedLocalToUtcIso(occurrenceDate, startParts.time, timeZone, { nonexistent: 'next' });
      const endDate = overnightEndDate(occurrenceDate, startParts.time, endParts.time);
      const end = zonedLocalToUtcIso(endDate, endParts.time, timeZone, { nonexistent: 'next' });
      nextPatch.start = start;
      nextPatch.end = end;
      nextPatch.dayId = occurrence.dayId;
    }
    return { eventId: occurrence.id, patch: nextPatch };
  });
};

export const occurrenceLocalDates = (
  events: PlannerEvent[],
  timeZone: string,
): string[] => events.map((event) => utcIsoToZonedParts(event.start, timeZone).date);

export const preserveOccurrenceDate = (
  occurrence: PlannerEvent,
  nextStartIso: string,
  timeZone: string,
): string => {
  const date = utcIsoToZonedParts(occurrence.start, timeZone).date;
  return wallClockOnDate(nextStartIso, date, timeZone);
};
