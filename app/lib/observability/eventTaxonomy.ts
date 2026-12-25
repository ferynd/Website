export const ALLOWED_EVENT_FIELDS = [
  'operation',
  'stage',
  'status',
  'durationBucket',
  'releaseSha',
  'errorCategory',
] as const;

export const EVENT_STATUSES = ['ok', 'error', 'denied', 'timeout'] as const;
export const DURATION_BUCKETS = ['<50ms', '50-199ms', '200-999ms', '1-4s', '>=5s'] as const;
export const ERROR_CATEGORIES = [
  'auth',
  'validation',
  'timeout',
  'provider',
  'unavailable',
  'internal',
  'unknown',
] as const;

/** Field names that must never appear on an observability event. */
export const FORBIDDEN_EVENT_FIELDS = [
  'transcript',
  'transcriptText',
  'notes',
  'mood',
  'moodNotes',
  'conflict',
  'conflictContent',
  'reflection',
  'recipe',
  'recipeData',
  'ingredients',
  'authToken',
  'token',
  'idToken',
  'id_token',
  'authorization',
  'password',
  'booking',
  'bookingDetails',
  'reservation',
  'confirmation',
  'providerBody',
  'rawProviderBody',
  'rawBody',
  'body',
  'stack',
  'stackTrace',
  'message',
  'email',
  'uid',
] as const;

export type ObservabilityStatus = (typeof EVENT_STATUSES)[number];
export type DurationBucket = (typeof DURATION_BUCKETS)[number];
export type ErrorCategory = (typeof ERROR_CATEGORIES)[number];

export type SafeObservabilityEvent = {
  operation: string;
  stage: string;
  status: ObservabilityStatus;
  durationBucket: DurationBucket;
  releaseSha: string;
  errorCategory?: ErrorCategory;
};

export type EventValidation =
  | { ok: true; event: SafeObservabilityEvent }
  | { ok: false; reasons: string[] };

const TOKEN_PATTERN = /^[a-z][a-z0-9._-]{0,63}$/;
const SHA_PATTERN = /^(?:unknown|[0-9a-f]{7,40})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function forbiddenKey(key: string): boolean {
  const normalized = key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  return FORBIDDEN_EVENT_FIELDS.some((field) => field.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() === normalized);
}

export function durationBucket(durationMs: number): DurationBucket {
  if (!Number.isFinite(durationMs) || durationMs < 50) return '<50ms';
  if (durationMs < 200) return '50-199ms';
  if (durationMs < 1000) return '200-999ms';
  if (durationMs < 5000) return '1-4s';
  return '>=5s';
}

/**
 * Accept only the privacy-safe taxonomy. Extra keys, nested objects, and
 * forbidden field names are rejected rather than stripped, so tests fail
 * closed when a caller tries to attach user content.
 */
export function validateObservabilityEvent(input: unknown): EventValidation {
  if (!isRecord(input)) return { ok: false, reasons: ['event must be a plain object'] };
  const reasons: string[] = [];
  for (const key of Object.keys(input)) {
    if (forbiddenKey(key)) reasons.push(`forbidden field: ${key}`);
    else if (!(ALLOWED_EVENT_FIELDS as readonly string[]).includes(key)) reasons.push(`unexpected field: ${key}`);
    const value = input[key];
    if (value !== undefined && (typeof value === 'object' || typeof value === 'function')) {
      reasons.push(`non-scalar field: ${key}`);
    }
  }
  const operation = input.operation;
  const stage = input.stage;
  const status = input.status;
  const duration = input.durationBucket;
  const releaseSha = input.releaseSha;
  const errorCategory = input.errorCategory;
  if (typeof operation !== 'string' || !TOKEN_PATTERN.test(operation)) reasons.push('invalid operation');
  if (typeof stage !== 'string' || !TOKEN_PATTERN.test(stage)) reasons.push('invalid stage');
  if (typeof status !== 'string' || !(EVENT_STATUSES as readonly string[]).includes(status)) reasons.push('invalid status');
  if (typeof duration !== 'string' || !(DURATION_BUCKETS as readonly string[]).includes(duration)) {
    reasons.push('invalid durationBucket');
  }
  if (typeof releaseSha !== 'string' || !SHA_PATTERN.test(releaseSha)) reasons.push('invalid releaseSha');
  if (errorCategory !== undefined) {
    if (typeof errorCategory !== 'string' || !(ERROR_CATEGORIES as readonly string[]).includes(errorCategory)) {
      reasons.push('invalid errorCategory');
    }
  }
  if (status === 'ok' && errorCategory !== undefined) reasons.push('ok events cannot include errorCategory');
  if (status !== 'ok' && errorCategory === undefined) reasons.push('failed events require errorCategory');
  if (reasons.length) return { ok: false, reasons };
  const event: SafeObservabilityEvent = {
    operation: operation as string,
    stage: stage as string,
    status: status as ObservabilityStatus,
    durationBucket: duration as DurationBucket,
    releaseSha: releaseSha as string,
  };
  if (errorCategory !== undefined) event.errorCategory = errorCategory as ErrorCategory;
  return { ok: true, event };
}
