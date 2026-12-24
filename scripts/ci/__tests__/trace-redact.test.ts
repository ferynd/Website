import { describe, expect, it } from 'vitest';
import { redactTraceText, traceContainsSecrets } from '../lib/trace-redact.mjs';

describe('playwright trace redaction', () => {
  it('strips passwords and bearer tokens from trace text', () => {
    const source = [
      '{"password":"Example-Pass-1!"}',
      'Authorization: Bearer abc.def.ghiJKLmnop',
      '{"idToken":"aaa.bbb.ccc"}',
    ].join('\n');
    const redacted = redactTraceText(source);
    expect(redacted).not.toContain('Example-Pass-1!');
    expect(redacted).not.toContain('abc.def.ghiJKLmnop');
    expect(redacted).not.toContain('aaa.bbb.ccc');
    expect(traceContainsSecrets(redacted)).toBe(false);
  });

  it('detects leftover secrets', () => {
    expect(traceContainsSecrets('{"password":"Example-Pass-1!"}')).toBe(true);
  });
});
