import { describe, expect, it } from 'vitest';
import { enumeratePlannerDays } from '../plannerDays';
import { buildSeriesOccurrencePatches, expandDailyRecurrence, occurrenceLocalDates } from '../recurrence';
import type { PlannerEvent } from '../types';
import { utcIsoToZonedParts, zonedLocalToUtcIso, ZonedTimeError } from '../zonedTime';

const tokyoDays = enumeratePlannerDays('2026-03-07', '2026-03-10');

const occurrence = (id: string, date: string, groupId = 'series-1'): PlannerEvent => ({
  id,
  type: 'block',
  dayId: date,
  title: 'Breakfast',
  start: zonedLocalToUtcIso(date, '09:00', 'America/New_York'),
  end: zonedLocalToUtcIso(date, '10:00', 'America/New_York'),
  timezone: 'America/New_York',
  groupId,
});

describe('expandDailyRecurrence', () => {
  it('keeps the same Tokyo wall clock on each trip day', () => {
    const days = enumeratePlannerDays('2024-05-20', '2024-05-22');
    const occurrences = expandDailyRecurrence({
      dayId: '2024-05-20',
      dayOrder: days.dayOrder,
      days: days.days,
      startTime: '09:00',
      endTime: '10:00',
      timeZone: 'Asia/Tokyo',
      recurrence: { mode: 'daily-count', count: 3 },
    });
    expect(occurrences.map((row) => row.start)).toEqual([
      '2024-05-20T00:00:00.000Z',
      '2024-05-21T00:00:00.000Z',
      '2024-05-22T00:00:00.000Z',
    ]);
  });

  it('preserves local 09:00 across a New York fall-back boundary', () => {
    const days = enumeratePlannerDays('2026-10-31', '2026-11-02');
    const occurrences = expandDailyRecurrence({
      dayId: '2026-10-31',
      dayOrder: days.dayOrder,
      days: days.days,
      startTime: '09:00',
      endTime: '10:00',
      timeZone: 'America/New_York',
      recurrence: { mode: 'daily-until-end' },
    });
    expect(occurrences.map((row) => utcIsoToZonedParts(row.start, 'America/New_York').time)).toEqual([
      '09:00',
      '09:00',
      '09:00',
    ]);
    expect(occurrences.map((row) => row.start)).toEqual([
      '2026-10-31T13:00:00.000Z',
      '2026-11-01T14:00:00.000Z',
      '2026-11-02T14:00:00.000Z',
    ]);
  });

  it('preserves local 09:00 across a New York spring-forward boundary', () => {
    const occurrences = expandDailyRecurrence({
      dayId: '2026-03-07',
      dayOrder: tokyoDays.dayOrder,
      days: tokyoDays.days,
      startTime: '09:00',
      endTime: '10:00',
      timeZone: 'America/New_York',
      recurrence: { mode: 'daily-until-end' },
    });
    expect(occurrences.map((row) => utcIsoToZonedParts(row.start, 'America/New_York').time)).toEqual([
      '09:00',
      '09:00',
      '09:00',
      '09:00',
    ]);
    expect(new Set(occurrences.map((row) => row.start)).size).toBe(4);
  });

  it('keeps a chosen later fall-back instant on the first occurrence', () => {
    const days = enumeratePlannerDays('2026-11-01', '2026-11-02');
    const laterStart = zonedLocalToUtcIso('2026-11-01', '01:30', 'America/New_York', { ambiguous: 'later' });
    const laterEnd = zonedLocalToUtcIso('2026-11-01', '02:30', 'America/New_York');
    expect(laterStart).toBe('2026-11-01T06:30:00.000Z');
    const occurrences = expandDailyRecurrence({
      dayId: '2026-11-01',
      dayOrder: days.dayOrder,
      days: days.days,
      startTime: '01:30',
      endTime: '02:30',
      timeZone: 'America/New_York',
      recurrence: { mode: 'none' },
      startAmbiguous: 'later',
      preserveStart: laterStart,
      preserveEnd: laterEnd,
    });
    expect(occurrences).toHaveLength(1);
    expect(occurrences[0]?.start).toBe('2026-11-01T06:30:00.000Z');
  });

  it('carries the later fall-back choice into additional daily occurrences', () => {
    const days = enumeratePlannerDays('2026-10-31', '2026-11-02');
    const laterStart = zonedLocalToUtcIso('2026-10-31', '01:30', 'America/New_York');
    const laterEnd = zonedLocalToUtcIso('2026-10-31', '02:30', 'America/New_York');
    const occurrences = expandDailyRecurrence({
      dayId: '2026-10-31',
      dayOrder: days.dayOrder,
      days: days.days,
      startTime: '01:30',
      endTime: '02:30',
      timeZone: 'America/New_York',
      recurrence: { mode: 'daily-until-end' },
      startAmbiguous: 'later',
      preserveStart: laterStart,
      preserveEnd: laterEnd,
    });
    expect(occurrences[0]?.start).toBe(laterStart);
    expect(occurrences[1]?.start).toBe('2026-11-01T06:30:00.000Z');
    expect(occurrences[2]?.start).toBe(zonedLocalToUtcIso('2026-11-02', '01:30', 'America/New_York'));
  });
});

describe('buildSeriesOccurrencePatches', () => {
  const series = [
    occurrence('a', '2026-03-07'),
    occurrence('b', '2026-03-08'),
    occurrence('c', '2026-03-09'),
  ];
  const days = enumeratePlannerDays('2026-03-07', '2026-03-09').days;

  it('applies a series time edit to each occurrence date instead of collapsing them', () => {
    const patches = buildSeriesOccurrencePatches({
      selected: series[0],
      series,
      days,
      timeZone: 'America/New_York',
      patch: {
        title: 'Brunch',
        start: zonedLocalToUtcIso('2026-03-07', '11:00', 'America/New_York'),
        end: zonedLocalToUtcIso('2026-03-07', '12:30', 'America/New_York'),
      },
    });
    const starts = patches.map((row) => String(row.patch.start));
    expect(occurrenceLocalDates(
      patches.map((row, index) => ({ ...series[index], start: String(row.patch.start) })),
      'America/New_York',
    )).toEqual(['2026-03-07', '2026-03-08', '2026-03-09']);
    expect(new Set(starts).size).toBe(3);
    expect(patches.every((row) => row.patch.title === 'Brunch')).toBe(true);
    expect(patches.map((row) => utcIsoToZonedParts(String(row.patch.start), 'America/New_York').time)).toEqual([
      '11:00',
      '11:00',
      '11:00',
    ]);
  });

  it('does not rewrite timestamps when a series edit only changes shared metadata', () => {
    const patches = buildSeriesOccurrencePatches({
      selected: series[1],
      series,
      days,
      timeZone: 'America/New_York',
      patch: {
        title: 'Coffee',
        start: series[1].start,
        end: series[1].end,
      },
    });
    expect(patches.every((row) => row.patch.start === undefined && row.patch.end === undefined)).toBe(true);
  });

  it('ignores detached occurrences that no longer share the series id', () => {
    const detached = { ...occurrence('d', '2026-03-10'), groupId: undefined };
    const patches = buildSeriesOccurrencePatches({
      selected: series[0],
      series: [...series, detached],
      days: { ...days, '2026-03-10': { id: '2026-03-10', date: '2026-03-10' } },
      timeZone: 'America/New_York',
      patch: { title: 'Series only' },
    });
    expect(patches.map((row) => row.eventId)).toEqual(['a', 'b', 'c']);
  });

  it('keeps each occurrence on its own date across a fall-back series time edit', () => {
    const fallSeries = [
      occurrence('a', '2026-10-31'),
      occurrence('b', '2026-11-01'),
      occurrence('c', '2026-11-02'),
    ];
    const days = enumeratePlannerDays('2026-10-31', '2026-11-02').days;
    const patches = buildSeriesOccurrencePatches({
      selected: fallSeries[0],
      series: fallSeries,
      days,
      timeZone: 'America/New_York',
      patch: {
        start: zonedLocalToUtcIso('2026-10-31', '11:00', 'America/New_York'),
        end: zonedLocalToUtcIso('2026-10-31', '12:00', 'America/New_York'),
      },
    });
    expect(occurrenceLocalDates(
      patches.map((row, index) => ({ ...fallSeries[index], start: String(row.patch.start) })),
      'America/New_York',
    )).toEqual(['2026-10-31', '2026-11-01', '2026-11-02']);
    expect(patches.map((row) => utcIsoToZonedParts(String(row.patch.start), 'America/New_York').time)).toEqual([
      '11:00',
      '11:00',
      '11:00',
    ]);
  });

  it('treats an ambiguity-only instant change as a series time edit', () => {
    const fallSeries = [
      {
        ...occurrence('a', '2026-11-01'),
        start: '2026-11-01T05:30:00.000Z',
        end: '2026-11-01T07:30:00.000Z',
      },
      {
        ...occurrence('b', '2026-11-02'),
        start: zonedLocalToUtcIso('2026-11-02', '01:30', 'America/New_York'),
        end: zonedLocalToUtcIso('2026-11-02', '02:30', 'America/New_York'),
      },
    ];
    const patches = buildSeriesOccurrencePatches({
      selected: fallSeries[0],
      series: fallSeries,
      days: enumeratePlannerDays('2026-11-01', '2026-11-02').days,
      timeZone: 'America/New_York',
      patch: {
        start: '2026-11-01T06:30:00.000Z',
        end: '2026-11-01T07:30:00.000Z',
      },
    });
    expect(patches[0]?.patch.start).toBe('2026-11-01T06:30:00.000Z');
    expect(patches[0]?.patch.end).toBe('2026-11-01T07:30:00.000Z');
    expect(patches[1]?.patch.start).toBe(zonedLocalToUtcIso('2026-11-02', '01:30', 'America/New_York'));
  });

  it('rejects a series time that disappears on a spring-forward occurrence', () => {
    expect(() => buildSeriesOccurrencePatches({
      selected: series[0],
      series,
      days,
      timeZone: 'America/New_York',
      patch: {
        start: zonedLocalToUtcIso('2026-03-07', '02:15', 'America/New_York'),
        end: zonedLocalToUtcIso('2026-03-07', '02:45', 'America/New_York'),
      },
    })).toThrow(ZonedTimeError);
  });
});
