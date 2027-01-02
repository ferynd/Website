/* ------------------------------------------------------------ */
/* CONFIGURATION: scheduling defaults for idea placement logic  */
/* ------------------------------------------------------------ */

import {
  durationMinutes,
  snapIsoToZonedIncrement,
  zonedLocalToUtcIso,
} from './zonedTime';

export interface IdeaSchedulingInput {
  dayDate: string;
  visibleStartHour: number;
  visibleEndHour: number;
  incrementMinutes: number;
  durationMinutes: number;
  existingEvents: Array<{ start: string; end: string }>;
  timeZone: string;
}

export interface IdeaSchedulingResult {
  start: Date;
  end: Date;
}

const toDaytime = (dayDate: string, hour: number, minute: number, timeZone: string) =>
  zonedLocalToUtcIso(
    dayDate,
    `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    timeZone,
    { nonexistent: 'next' },
  );

const clampToIncrement = (iso: string, incrementMinutes: number, timeZone: string, roundUp = false) => {
  if (!roundUp) {
    return snapIsoToZonedIncrement(iso, timeZone, incrementMinutes);
  }
  let snapped = snapIsoToZonedIncrement(iso, timeZone, incrementMinutes);
  const inputMs = new Date(iso).getTime();
  let guard = 0;
  while (new Date(snapped).getTime() < inputMs && guard < 96) {
    const advanced = new Date(new Date(snapped).getTime() + incrementMinutes * 60_000).toISOString();
    const next = snapIsoToZonedIncrement(advanced, timeZone, incrementMinutes);
    snapped = new Date(next).getTime() > new Date(snapped).getTime() ? next : advanced;
    guard += 1;
  }
  return snapped;
};

const addElapsedMinutes = (iso: string, minutes: number) =>
  new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();

/**
 * Computes the best-effort start/end timestamps for scheduling an idea on a given day.
 *
 * The algorithm preserves the existing gap-first behaviour for partially booked days while
 * ensuring fully booked days push new ideas to the end of the last block rather than
 * overlapping or shifting earlier events.
 */
export const computeIdeaSlot = ({
  dayDate,
  visibleStartHour,
  visibleEndHour,
  incrementMinutes,
  durationMinutes: slotDuration,
  existingEvents,
  timeZone,
}: IdeaSchedulingInput): IdeaSchedulingResult => {
  const limitIso = toDaytime(dayDate, visibleEndHour, 0, timeZone);
  let cursorIso = clampToIncrement(toDaytime(dayDate, visibleStartHour, 0, timeZone), incrementMinutes, timeZone);
  const sortedEvents = [...existingEvents]
    .map((event) => ({
      start: event.start,
      end: event.end,
    }))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

  let latestExistingEndSnapped = cursorIso;

  for (const existing of sortedEvents) {
    if (new Date(existing.end).getTime() > new Date(latestExistingEndSnapped).getTime()) {
      latestExistingEndSnapped = clampToIncrement(existing.end, incrementMinutes, timeZone, true);
    }

    if (new Date(existing.end).getTime() <= new Date(cursorIso).getTime()) {
      continue;
    }

    if (new Date(existing.start).getTime() > new Date(cursorIso).getTime()) {
      const gapMinutes = durationMinutes(cursorIso, existing.start);
      if (gapMinutes >= slotDuration) {
        break;
      }
    }

    cursorIso = clampToIncrement(existing.end, incrementMinutes, timeZone, true);
    if (new Date(cursorIso).getTime() >= new Date(limitIso).getTime()) {
      break;
    }
  }

  let startIso = cursorIso;
  let endIso = addElapsedMinutes(startIso, slotDuration);

  if (new Date(cursorIso).getTime() >= new Date(limitIso).getTime() && sortedEvents.length > 0) {
    startIso = latestExistingEndSnapped;
    endIso = addElapsedMinutes(startIso, slotDuration);
  } else if (new Date(endIso).getTime() > new Date(limitIso).getTime()) {
    endIso = clampToIncrement(limitIso, incrementMinutes, timeZone, false);
    startIso = addElapsedMinutes(endIso, -slotDuration);
    const visibleStart = toDaytime(dayDate, visibleStartHour, 0, timeZone);
    if (new Date(startIso).getTime() < new Date(visibleStart).getTime()) {
      startIso = clampToIncrement(visibleStart, incrementMinutes, timeZone);
      endIso = addElapsedMinutes(startIso, slotDuration);
    }
  }

  return { start: new Date(startIso), end: new Date(endIso) };
};
