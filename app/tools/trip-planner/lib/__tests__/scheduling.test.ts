/* ------------------------------------------------------------ */
/* CONFIGURATION: baseline scheduling inputs for test scenarios */
/* ------------------------------------------------------------ */

import { describe, expect, it } from 'vitest';
import { computeIdeaSlot } from '../scheduling';
import { zonedLocalToUtcIso } from '../zonedTime';

const BASE_INPUT = {
  dayDate: '2024-05-20',
  visibleStartHour: 8,
  visibleEndHour: 20,
  incrementMinutes: 30,
  timeZone: 'UTC',
};

const durationMinutes = 120;

const utc = (time: string) => zonedLocalToUtcIso('2024-05-20', time, 'UTC');

describe('computeIdeaSlot', () => {
  it('places a new idea after the final block when the day is full', () => {
    const result = computeIdeaSlot({
      ...BASE_INPUT,
      durationMinutes,
      existingEvents: [
        { start: utc('08:00'), end: utc('10:00') },
        { start: utc('10:00'), end: utc('12:00') },
        { start: utc('12:00'), end: utc('20:00') },
      ],
    });

    expect(result.start.toISOString()).toBe(utc('20:00'));
    expect(result.end.getTime() - result.start.getTime()).toBe(durationMinutes * 60000);
  });

  it('rounds up to the next increment when the last event spills past the visible window', () => {
    const result = computeIdeaSlot({
      ...BASE_INPUT,
      durationMinutes,
      existingEvents: [
        { start: utc('08:00'), end: utc('19:00') },
        { start: utc('19:00'), end: utc('21:10') },
      ],
    });

    expect(result.start.toISOString()).toBe(utc('21:30'));
    expect(result.end.getTime() - result.start.getTime()).toBe(durationMinutes * 60000);
  });

  it('keeps existing gap placement when room is available earlier in the day', () => {
    const result = computeIdeaSlot({
      ...BASE_INPUT,
      durationMinutes,
      existingEvents: [
        { start: utc('08:00'), end: utc('09:00') },
        { start: utc('11:00'), end: utc('12:00') },
      ],
    });

    expect(result.start.toISOString()).toBe(utc('09:00'));
  });

  it('places the same Tokyo wall clock even when existing events are stored as UTC instants', () => {
    const result = computeIdeaSlot({
      dayDate: '2024-05-20',
      visibleStartHour: 8,
      visibleEndHour: 20,
      incrementMinutes: 30,
      durationMinutes: 60,
      timeZone: 'Asia/Tokyo',
      existingEvents: [
        {
          start: zonedLocalToUtcIso('2024-05-20', '08:00', 'Asia/Tokyo'),
          end: zonedLocalToUtcIso('2024-05-20', '09:00', 'Asia/Tokyo'),
        },
      ],
    });
    expect(result.start.toISOString()).toBe(zonedLocalToUtcIso('2024-05-20', '09:00', 'Asia/Tokyo'));
  });

  it('uses elapsed duration so a fall-back gap does not overlap the next event', () => {
    const existingStart = zonedLocalToUtcIso('2026-11-01', '02:30', 'America/New_York');
    const existingEnd = zonedLocalToUtcIso('2026-11-01', '04:00', 'America/New_York');
    const result = computeIdeaSlot({
      dayDate: '2026-11-01',
      visibleStartHour: 0,
      visibleEndHour: 20,
      incrementMinutes: 30,
      durationMinutes: 180,
      timeZone: 'America/New_York',
      existingEvents: [{ start: existingStart, end: existingEnd }],
    });
    expect(result.start.toISOString()).toBe(zonedLocalToUtcIso('2026-11-01', '00:00', 'America/New_York'));
    expect(result.end.getTime() - result.start.getTime()).toBe(180 * 60_000);
    expect(result.end.getTime()).toBeLessThanOrEqual(new Date(existingStart).getTime());
  });

  it('does not round a later fall-back end backward into the existing event', () => {
    const result = computeIdeaSlot({
      dayDate: '2026-11-01',
      visibleStartHour: 0,
      visibleEndHour: 4,
      incrementMinutes: 30,
      durationMinutes: 30,
      timeZone: 'America/New_York',
      existingEvents: [{ start: '2026-11-01T04:00:00.000Z', end: '2026-11-01T06:00:00.000Z' }],
    });
    expect(result.start.toISOString()).toBe('2026-11-01T06:00:00.000Z');
    expect(result.end.toISOString()).toBe('2026-11-01T06:30:00.000Z');
    expect(result.start.getTime()).toBeGreaterThanOrEqual(new Date('2026-11-01T06:00:00.000Z').getTime());
  });
});
