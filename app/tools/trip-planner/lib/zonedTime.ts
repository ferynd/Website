/* ------------------------------------------------------------ */
/* CONFIGURATION: planner-local wall clock ↔ UTC instant contract */
/* ------------------------------------------------------------ */

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^(\d{2}):(\d{2})(?::(\d{2}))?$/;
const MINUTES_IN_MS = 60_000;
const FORMATTER_CACHE = new Map<string, Intl.DateTimeFormat>();

export type AmbiguousTimeResolution = 'earlier' | 'later';

export class ZonedTimeError extends Error {
  readonly code: 'invalid' | 'nonexistent' | 'ambiguous';

  constructor(code: 'invalid' | 'nonexistent' | 'ambiguous', message: string) {
    super(message);
    this.name = 'ZonedTimeError';
    this.code = code;
  }
}

export interface ZonedDateTimeParts {
  date: string;
  time: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

interface LocalComponents {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const pad = (value: number, size = 2) => String(value).padStart(size, '0');

const formatterFor = (timeZone: string) => {
  const cached = FORMATTER_CACHE.get(timeZone);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  FORMATTER_CACHE.set(timeZone, formatter);
  return formatter;
};

export const isValidTimeZone = (timeZone: string): boolean => {
  try {
    formatterFor(timeZone).format(new Date());
    return true;
  } catch {
    return false;
  }
};

const parseDate = (date: string): Pick<LocalComponents, 'year' | 'month' | 'day'> => {
  const match = DATE_RE.exec(date);
  if (!match) {
    throw new ZonedTimeError('invalid', `Date must be YYYY-MM-DD, received "${date}".`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    throw new ZonedTimeError('invalid', `Date "${date}" is not a real calendar day.`);
  }
  return { year, month, day };
};

export const isCompleteClockTime = (time: string): boolean => {
  try {
    parseTime(time);
    return true;
  } catch {
    return false;
  }
};

const parseTime = (time: string): Pick<LocalComponents, 'hour' | 'minute' | 'second'> => {
  const match = TIME_RE.exec(time);
  if (!match) {
    throw new ZonedTimeError('invalid', `Time must be HH:MM, received "${time}".`);
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] ?? '0');
  if (hour > 23 || minute > 59 || second > 59) {
    throw new ZonedTimeError('invalid', `Time "${time}" is outside a 24-hour clock.`);
  }
  return { hour, minute, second };
};

const partsFromInstant = (instant: Date, timeZone: string): LocalComponents => {
  if (!isValidTimeZone(timeZone)) {
    throw new ZonedTimeError('invalid', `Unknown timezone "${timeZone}".`);
  }
  const map: Record<string, string> = {};
  for (const part of formatterFor(timeZone).formatToParts(instant)) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
  };
};

const localAsUtcMs = (parts: LocalComponents) =>
  Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);

const offsetMsAt = (instantMs: number, timeZone: string) =>
  localAsUtcMs(partsFromInstant(new Date(instantMs), timeZone)) - instantMs;

const sameLocal = (left: LocalComponents, right: LocalComponents) =>
  left.year === right.year
  && left.month === right.month
  && left.day === right.day
  && left.hour === right.hour
  && left.minute === right.minute
  && left.second === right.second;

const instantForLocal = (wanted: LocalComponents, timeZone: string): number[] => {
  const utcGuess = localAsUtcMs(wanted);
  const firstOffset = offsetMsAt(utcGuess, timeZone);
  const candidates = new Set<number>([
    utcGuess - firstOffset,
    utcGuess - offsetMsAt(utcGuess - firstOffset, timeZone),
    utcGuess - offsetMsAt(utcGuess - firstOffset - 3_600_000, timeZone),
    utcGuess - offsetMsAt(utcGuess - firstOffset + 3_600_000, timeZone),
  ]);
  return [...candidates]
    .filter((instantMs) => sameLocal(partsFromInstant(new Date(instantMs), timeZone), wanted))
    .sort((a, b) => a - b);
};

export const utcIsoToZonedParts = (iso: string, timeZone: string): ZonedDateTimeParts => {
  const instant = new Date(iso);
  if (Number.isNaN(instant.getTime())) {
    throw new ZonedTimeError('invalid', `Timestamp "${iso}" is not a valid instant.`);
  }
  const parts = partsFromInstant(instant, timeZone);
  return {
    ...parts,
    date: `${pad(parts.year, 4)}-${pad(parts.month)}-${pad(parts.day)}`,
    time: `${pad(parts.hour)}:${pad(parts.minute)}`,
  };
};

export const formatZonedTime = (iso: string, timeZone: string): string => {
  const parts = utcIsoToZonedParts(iso, timeZone);
  const hour12 = parts.hour % 12 === 0 ? 12 : parts.hour % 12;
  const suffix = parts.hour < 12 ? 'AM' : 'PM';
  return `${hour12}:${pad(parts.minute)} ${suffix}`;
};

export const formatPlannerDateLabel = (date: string): string => {
  const { year, month, day } = parseDate(date);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
};

export const addCalendarDays = (date: string, days: number): string => {
  const { year, month, day } = parseDate(date);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return `${pad(next.getUTCFullYear(), 4)}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
};

export const compareCalendarDates = (left: string, right: string): number => left.localeCompare(right);

export const overnightEndDate = (startDate: string, startTime: string, endTime: string): string => {
  const start = parseTime(startTime);
  const end = parseTime(endTime);
  const startMinutes = start.hour * 60 + start.minute;
  const endMinutes = end.hour * 60 + end.minute;
  return endMinutes <= startMinutes ? addCalendarDays(startDate, 1) : startDate;
};

export const zonedLocalToUtcIso = (
  date: string,
  time: string,
  timeZone: string,
  options?: { ambiguous?: AmbiguousTimeResolution; nonexistent?: 'reject' | 'next' },
): string => {
  const wanted: LocalComponents = { ...parseDate(date), ...parseTime(time) };
  const matches = instantForLocal(wanted, timeZone);
  if (matches.length === 0) {
    if (options?.nonexistent === 'next') {
      return skipNonexistentLocal(wanted, timeZone);
    }
    throw new ZonedTimeError(
      'nonexistent',
      `${date} ${time} does not exist in ${timeZone} because of a daylight-saving jump.`,
    );
  }
  if (matches.length > 1 && !options?.ambiguous) {
    const earlier = matches[0];
    return new Date(earlier).toISOString();
  }
  const chosen = options?.ambiguous === 'later' ? matches[matches.length - 1] : matches[0];
  return new Date(chosen).toISOString();
};

const skipNonexistentLocal = (wanted: LocalComponents, timeZone: string): string => {
  let date = `${pad(wanted.year, 4)}-${pad(wanted.month)}-${pad(wanted.day)}`;
  let minuteOfDay = wanted.hour * 60 + wanted.minute;
  for (let step = 0; step < 180; step += 1) {
    minuteOfDay += 1;
    if (minuteOfDay >= 1440) {
      minuteOfDay -= 1440;
      date = addCalendarDays(date, 1);
    }
    const hour = Math.floor(minuteOfDay / 60);
    const minute = minuteOfDay % 60;
    const matches = instantForLocal(
      { ...parseDate(date), hour, minute, second: wanted.second },
      timeZone,
    );
    if (matches.length > 0) {
      return new Date(matches[0]).toISOString();
    }
  }
  throw new ZonedTimeError('nonexistent', `Could not find the next valid time in ${timeZone}.`);
};

export const inspectLocalTime = (
  date: string,
  time: string,
  timeZone: string,
): { status: 'unique' | 'nonexistent' | 'ambiguous'; instants: string[] } => {
  const wanted: LocalComponents = { ...parseDate(date), ...parseTime(time) };
  const matches = instantForLocal(wanted, timeZone).map((value) => new Date(value).toISOString());
  if (matches.length === 0) return { status: 'nonexistent', instants: [] };
  if (matches.length > 1) return { status: 'ambiguous', instants: matches };
  return { status: 'unique', instants: matches };
};

export const ambiguousChoiceForInstant = (
  date: string,
  time: string,
  timeZone: string,
  instant: string,
): AmbiguousTimeResolution | undefined => {
  if (!isCompleteClockTime(time)) return undefined;
  const inspected = inspectLocalTime(date, time, timeZone);
  if (inspected.status !== 'ambiguous') return undefined;
  const normalized = new Date(instant).toISOString();
  return inspected.instants[inspected.instants.length - 1] === normalized ? 'later' : 'earlier';
};

export const wallClockOnDate = (
  iso: string,
  targetDate: string,
  timeZone: string,
  options?: { ambiguous?: AmbiguousTimeResolution },
): string => {
  const parts = utcIsoToZonedParts(iso, timeZone);
  return zonedLocalToUtcIso(targetDate, `${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`, timeZone, {
    ...options,
    nonexistent: 'next',
  });
};

export const addZonedMinutes = (
  iso: string,
  minutes: number,
  timeZone: string,
): string => {
  const parts = utcIsoToZonedParts(iso, timeZone);
  const total = parts.hour * 60 + parts.minute + minutes;
  const dayDelta = Math.floor(total / 1440);
  const minuteOfDay = ((total % 1440) + 1440) % 1440;
  const date = addCalendarDays(parts.date, dayDelta);
  const hour = Math.floor(minuteOfDay / 60);
  const minute = minuteOfDay % 60;
  return zonedLocalToUtcIso(date, `${pad(hour)}:${pad(minute)}:${pad(parts.second)}`, timeZone, {
    nonexistent: 'next',
  });
};

export const snapIsoToZonedIncrement = (
  iso: string,
  timeZone: string,
  incrementMinutes: number,
): string => {
  if (!Number.isFinite(incrementMinutes) || incrementMinutes <= 0) {
    return iso;
  }
  const parts = utcIsoToZonedParts(iso, timeZone);
  const minuteOfDay = parts.hour * 60 + parts.minute;
  const rounded = Math.round(minuteOfDay / incrementMinutes) * incrementMinutes;
  const dayDelta = rounded >= 1440 ? 1 : 0;
  const snappedMinute = rounded >= 1440 ? 0 : rounded;
  const date = addCalendarDays(parts.date, dayDelta);
  const hour = Math.floor(snappedMinute / 60);
  const minute = snappedMinute % 60;
  const snappedClock = `${pad(hour)}:${pad(minute)}`;
  const sourceAmbiguous = ambiguousChoiceForInstant(parts.date, parts.time, timeZone, iso);
  const snappedAmbiguous = inspectLocalTime(date, snappedClock, timeZone).status === 'ambiguous'
    ? (sourceAmbiguous ?? 'earlier')
    : undefined;
  return zonedLocalToUtcIso(date, snappedClock, timeZone, {
    nonexistent: 'next',
    ambiguous: snappedAmbiguous,
  });
};

export const minutesFromVisibleStart = (
  iso: string,
  visibleStartHour: number,
  timeZone: string,
  dayDate?: string,
): number => {
  const parts = utcIsoToZonedParts(iso, timeZone);
  const minuteOfDay = parts.hour * 60 + parts.minute + parts.second / 60;
  if (!dayDate || parts.date === dayDate) {
    return minuteOfDay - visibleStartHour * 60;
  }
  if (parts.date > dayDate) {
    return minuteOfDay + 1440 - visibleStartHour * 60;
  }
  return minuteOfDay - 1440 - visibleStartHour * 60;
};

export const durationMinutes = (startIso: string, endIso: string): number =>
  (new Date(endIso).getTime() - new Date(startIso).getTime()) / MINUTES_IN_MS;

export const assertPositiveInterval = (startIso: string, endIso: string): void => {
  if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
    throw new ZonedTimeError('invalid', 'End time must be after start time.');
  }
};

export const preserveMovedInterval = (
  originalStart: string,
  originalEnd: string,
  nextStart: string,
  nextEnd: string,
): { start: string; end: string } => {
  if (new Date(nextEnd).getTime() > new Date(nextStart).getTime()) {
    return { start: nextStart, end: nextEnd };
  }
  const durationMs = Math.max(
    new Date(originalEnd).getTime() - new Date(originalStart).getTime(),
    MINUTES_IN_MS,
  );
  return {
    start: nextStart,
    end: new Date(new Date(nextStart).getTime() + durationMs).toISOString(),
  };
};

export const buildEventInstants = (
  dayDate: string,
  startTime: string,
  endTime: string,
  timeZone: string,
  options?: {
    ambiguous?: AmbiguousTimeResolution;
    startAmbiguous?: AmbiguousTimeResolution;
    endAmbiguous?: AmbiguousTimeResolution;
  },
): { start: string; end: string } => {
  const start = zonedLocalToUtcIso(dayDate, startTime, timeZone, {
    ambiguous: options?.startAmbiguous ?? options?.ambiguous,
  });
  const endDate = overnightEndDate(dayDate, startTime, endTime);
  const end = zonedLocalToUtcIso(endDate, endTime, timeZone, {
    ambiguous: options?.endAmbiguous ?? options?.ambiguous,
  });
  if (new Date(end).getTime() <= new Date(start).getTime()) {
    throw new ZonedTimeError('invalid', 'End time must be after start time.');
  }
  return { start, end };
};
