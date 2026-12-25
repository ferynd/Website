import { describe, expect, it } from 'vitest';
import {
  FORBIDDEN_EVENT_FIELDS,
  durationBucket,
  validateObservabilityEvent,
} from './eventTaxonomy';

const safeEvent = {
  operation: 'readiness',
  stage: 'probe',
  status: 'ok',
  durationBucket: '<50ms',
  releaseSha: 'abcdef1',
};

describe('privacy-safe event taxonomy', () => {
  it('accepts the allowed operation, stage, status, duration, and release fields', () => {
    expect(validateObservabilityEvent(safeEvent)).toEqual({ ok: true, event: safeEvent });
  });
  it('requires a coarse error category on failed events', () => {
    expect(validateObservabilityEvent({
      ...safeEvent,
      status: 'error',
      errorCategory: 'internal',
    }).ok).toBe(true);
    expect(validateObservabilityEvent({ ...safeEvent, status: 'error' }).ok).toBe(false);
  });
  it.each([...FORBIDDEN_EVENT_FIELDS])('rejects forbidden field %s', (field) => {
    const result = validateObservabilityEvent({ ...safeEvent, [field]: 'private-user-content' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reasons.some((reason) => reason.includes('forbidden field'))).toBe(true);
  });
  it('rejects transcript text, notes, conflict content, recipe data, auth tokens, booking details, and raw provider bodies', () => {
    const payloads = [
      { ...safeEvent, transcriptText: 'spoken words' },
      { ...safeEvent, notes: 'private note' },
      { ...safeEvent, conflictContent: 'argument details' },
      { ...safeEvent, recipeData: { title: 'soup' } },
      { ...safeEvent, authToken: 'Bearer FAKE' },
      { ...safeEvent, bookingDetails: 'CONF-123' },
      { ...safeEvent, rawProviderBody: '{"candidates":[]}' },
    ];
    for (const payload of payloads) expect(validateObservabilityEvent(payload).ok).toBe(false);
  });
  it('rejects unexpected fields and nested objects', () => {
    expect(validateObservabilityEvent({ ...safeEvent, extra: 'nope' }).ok).toBe(false);
    expect(validateObservabilityEvent({ ...safeEvent, operation: { nested: true } }).ok).toBe(false);
    expect(validateObservabilityEvent(null).ok).toBe(false);
  });
  it('rejects invalid duration buckets and error categories', () => {
    expect(validateObservabilityEvent({ ...safeEvent, durationBucket: '12ms' }).ok).toBe(false);
    expect(validateObservabilityEvent({
      ...safeEvent,
      status: 'error',
      errorCategory: 'stack-trace',
    }).ok).toBe(false);
    expect(validateObservabilityEvent({ ...safeEvent, errorCategory: 'internal' }).ok).toBe(false);
  });
  it('buckets durations without recording exact timings', () => {
    expect(durationBucket(12)).toBe('<50ms');
    expect(durationBucket(50)).toBe('50-199ms');
    expect(durationBucket(200)).toBe('200-999ms');
    expect(durationBucket(1000)).toBe('1-4s');
    expect(durationBucket(5000)).toBe('>=5s');
    expect(durationBucket(Number.NaN)).toBe('<50ms');
  });
});
