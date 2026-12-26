import { currentReleaseSha } from '@/app/lib/release';
import {
  durationBucket,
  validateObservabilityEvent,
  type ErrorCategory,
  type ObservabilityStatus,
  type SafeObservabilityEvent,
} from './eventTaxonomy';

export function buildSafeEvent(input: {
  operation: string;
  stage: string;
  status: ObservabilityStatus;
  durationMs?: number;
  errorCategory?: ErrorCategory;
  releaseSha?: string;
}): SafeObservabilityEvent | null {
  const candidate: Record<string, unknown> = {
    operation: input.operation,
    stage: input.stage,
    status: input.status,
    durationBucket: durationBucket(input.durationMs ?? 0),
    releaseSha: input.releaseSha ?? currentReleaseSha(),
  };
  if (input.status !== 'ok') candidate.errorCategory = input.errorCategory ?? 'unknown';
  const result = validateObservabilityEvent(candidate);
  return result.ok ? result.event : null;
}

/** Emit a privacy-safe event. Invalid payloads are dropped, never logged raw. */
export function logSafeEvent(input: Parameters<typeof buildSafeEvent>[0]): SafeObservabilityEvent | null {
  const event = buildSafeEvent(input);
  if (!event) return null;
  console.info(JSON.stringify(event));
  return event;
}
