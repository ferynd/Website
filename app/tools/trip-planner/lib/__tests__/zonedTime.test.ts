import { describe, expect, it } from 'vitest';
import {
  addCalendarDays,
  addZonedMinutes,
  ambiguousChoiceForInstant,
  assertPositiveInterval,
  buildEventInstants,
  compareCalendarDates,
  durationMinutes,
  formatPlannerDateLabel,
  formatZonedTime,
  inspectLocalTime,
  isCompleteClockTime,
  isValidTimeZone,
  minutesFromVisibleStart,
  overnightEndDate,
  preserveMovedInterval,
  snapIsoToZonedIncrement,
  utcIsoToZonedParts,
  wallClockOnDate,
  zonedLocalToUtcIso,
  ZonedTimeError,
} from '../zonedTime';

describe('zonedLocalToUtcIso', () => {
  it('maps the same Tokyo wall clock to one instant regardless of the host zone', () => {
    const instant = zonedLocalToUtcIso('2024-05-20', '09:00', 'Asia/Tokyo');
    expect(instant).toBe('2024-05-20T00:00:00.000Z');
    expect(zonedLocalToUtcIso('2024-05-20', '09:00', 'Asia/Tokyo')).toBe(instant);
  });

  it('uses Chicago offsets on both sides of a DST boundary', () => {
    expect(zonedLocalToUtcIso('2024-01-15', '09:00', 'America/Chicago')).toBe('2024-01-15T15:00:00.000Z');
    expect(zonedLocalToUtcIso('2024-05-20', '09:00', 'America/Chicago')).toBe('2024-05-20T14:00:00.000Z');
  });

  it('rejects a spring-forward gap and resolves a fall-back overlap to the earlier instant', () => {
    expect(() => zonedLocalToUtcIso('2026-03-08', '02:30', 'America/New_York')).toThrow(ZonedTimeError);
    expect(inspectLocalTime('2026-03-08', '02:30', 'America/New_York').status).toBe('nonexistent');
    const overlap = inspectLocalTime('2026-11-01', '01:30', 'America/New_York');
    expect(overlap.status).toBe('ambiguous');
    expect(overlap.instants).toEqual(['2026-11-01T05:30:00.000Z', '2026-11-01T06:30:00.000Z']);
    expect(zonedLocalToUtcIso('2026-11-01', '01:30', 'America/New_York')).toBe('2026-11-01T05:30:00.000Z');
    expect(zonedLocalToUtcIso('2026-11-01', '01:30', 'America/New_York', { ambiguous: 'later' })).toBe(
      '2026-11-01T06:30:00.000Z',
    );
  });
});

describe('display and overnight helpers', () => {
  it('reads stored instants back as planner-local wall clocks', () => {
    expect(utcIsoToZonedParts('2024-05-20T00:00:00.000Z', 'Asia/Tokyo')).toMatchObject({
      date: '2024-05-20',
      time: '09:00',
    });
    expect(formatPlannerDateLabel('2024-05-20')).toMatch(/May 20/);
  });

  it('places an overnight end on the next planner day', () => {
    const overnight = buildEventInstants('2024-05-20', '22:00', '01:00', 'Asia/Tokyo');
    expect(overnight.start).toBe('2024-05-20T13:00:00.000Z');
    expect(overnight.end).toBe('2024-05-20T16:00:00.000Z');
    expect(utcIsoToZonedParts(overnight.end, 'Asia/Tokyo')).toMatchObject({
      date: '2024-05-21',
      time: '01:00',
    });
  });

  it('positions timeline minutes from the planner zone rather than the host zone', () => {
    expect(minutesFromVisibleStart('2024-05-20T00:00:00.000Z', 6, 'Asia/Tokyo', '2024-05-20')).toBe(180);
  });
});

describe('drag and snap helpers', () => {
  it('adds and snaps minutes on the planner wall clock', () => {
    const start = zonedLocalToUtcIso('2024-05-20', '09:10', 'Asia/Tokyo');
    expect(snapIsoToZonedIncrement(start, 'Asia/Tokyo', 30)).toBe(
      zonedLocalToUtcIso('2024-05-20', '09:00', 'Asia/Tokyo'),
    );
    expect(addZonedMinutes(zonedLocalToUtcIso('2024-05-20', '23:30', 'Asia/Tokyo'), 45, 'Asia/Tokyo')).toBe(
      zonedLocalToUtcIso('2024-05-21', '00:15', 'Asia/Tokyo'),
    );
    expect(addZonedMinutes(zonedLocalToUtcIso('2024-05-21', '00:15', 'Asia/Tokyo'), -45, 'Asia/Tokyo')).toBe(
      zonedLocalToUtcIso('2024-05-20', '23:30', 'Asia/Tokyo'),
    );
    expect(snapIsoToZonedIncrement('not-an-instant', 'Asia/Tokyo', 0)).toBe('not-an-instant');
  });

  it('keeps the later fall-back occurrence when snapping an aligned instant', () => {
    expect(snapIsoToZonedIncrement('2026-11-01T06:00:00.000Z', 'America/New_York', 30)).toBe(
      '2026-11-01T06:00:00.000Z',
    );
    expect(snapIsoToZonedIncrement('2026-11-01T05:00:00.000Z', 'America/New_York', 30)).toBe(
      '2026-11-01T05:00:00.000Z',
    );
    expect(snapIsoToZonedIncrement('2026-11-01T06:10:00.000Z', 'America/New_York', 30)).toBe(
      '2026-11-01T06:00:00.000Z',
    );
  });
});

describe('validation and overnight positioning', () => {
  it('rejects malformed dates, times, zones, and instants', () => {
    expect(isValidTimeZone('Asia/Tokyo')).toBe(true);
    expect(isValidTimeZone('Not/AZone')).toBe(false);
    expect(() => zonedLocalToUtcIso('05/20/2024', '09:00', 'UTC')).toThrow(/YYYY-MM-DD/);
    expect(() => zonedLocalToUtcIso('2024-02-31', '09:00', 'UTC')).toThrow(/calendar day/);
    expect(() => zonedLocalToUtcIso('2024-05-20', '9:00', 'UTC')).toThrow(/HH:MM/);
    expect(() => zonedLocalToUtcIso('2024-05-20', '24:00', 'UTC')).toThrow(/24-hour/);
    expect(() => utcIsoToZonedParts('nope', 'UTC')).toThrow(/valid instant/);
    expect(() => utcIsoToZonedParts('2024-05-20T00:00:00.000Z', 'Not/AZone')).toThrow(/Unknown timezone/);
  });

  it('formats afternoon clocks and overnight timeline offsets', () => {
    const afternoon = zonedLocalToUtcIso('2024-05-20', '15:05', 'UTC');
    expect(formatZonedTime(afternoon, 'UTC')).toBe('3:05 PM');
    expect(formatZonedTime(zonedLocalToUtcIso('2024-05-20', '00:05', 'UTC'), 'UTC')).toBe('12:05 AM');
    const overnightEnd = zonedLocalToUtcIso('2024-05-21', '01:00', 'Asia/Tokyo');
    expect(minutesFromVisibleStart(overnightEnd, 6, 'Asia/Tokyo', '2024-05-20')).toBe(1140);
    expect(minutesFromVisibleStart(zonedLocalToUtcIso('2024-05-19', '23:00', 'Asia/Tokyo'), 6, 'Asia/Tokyo', '2024-05-20')).toBe(-420);
    expect(durationMinutes(afternoon, zonedLocalToUtcIso('2024-05-20', '16:05', 'UTC'))).toBe(60);
    expect(overnightEndDate('2024-05-20', '22:00', '01:00')).toBe('2024-05-21');
    expect(addCalendarDays('2024-05-20', 2)).toBe('2024-05-22');
    expect(compareCalendarDates('2024-05-20', '2024-05-21')).toBeLessThan(0);
  });

  it('moves a wall clock onto another date and skips a DST gap when asked', () => {
    const source = zonedLocalToUtcIso('2024-05-20', '09:00', 'Asia/Tokyo');
    expect(wallClockOnDate(source, '2024-05-22', 'Asia/Tokyo')).toBe('2024-05-22T00:00:00.000Z');
    expect(zonedLocalToUtcIso('2026-03-08', '02:30', 'America/New_York', { nonexistent: 'next' })).toBe(
      zonedLocalToUtcIso('2026-03-08', '03:00', 'America/New_York'),
    );
    expect(inspectLocalTime('2024-05-20', '09:00', 'Asia/Tokyo').status).toBe('unique');
  });

  it('treats incomplete clock strings as unfinished rather than throwing during diagnostics', () => {
    expect(isCompleteClockTime('')).toBe(false);
    expect(isCompleteClockTime('09:00')).toBe(true);
    expect(isCompleteClockTime('9:00')).toBe(false);
  });

  it('recovers the later fall-back choice from a stored instant', () => {
    expect(ambiguousChoiceForInstant(
      '2026-11-01',
      '01:30',
      'America/New_York',
      '2026-11-01T06:30:00.000Z',
    )).toBe('later');
    expect(ambiguousChoiceForInstant(
      '2026-11-01',
      '01:30',
      'America/New_York',
      '2026-11-01T05:30:00.000Z',
    )).toBe('earlier');
  });

  it('keeps a positive duration when a move lands both ends in a DST gap', () => {
    const originalStart = zonedLocalToUtcIso('2026-03-08', '01:15', 'America/New_York');
    const originalEnd = zonedLocalToUtcIso('2026-03-08', '01:45', 'America/New_York');
    const collapsedStart = addZonedMinutes(originalStart, 60, 'America/New_York');
    const collapsedEnd = addZonedMinutes(originalEnd, 60, 'America/New_York');
    expect(collapsedStart).toBe(collapsedEnd);
    const moved = preserveMovedInterval(originalStart, originalEnd, collapsedStart, collapsedEnd);
    expect(moved.end > moved.start).toBe(true);
    expect(new Date(moved.end).getTime() - new Date(moved.start).getTime()).toBe(30 * 60_000);
    expect(() => assertPositiveInterval(collapsedStart, collapsedEnd)).toThrow(ZonedTimeError);
  });
});
