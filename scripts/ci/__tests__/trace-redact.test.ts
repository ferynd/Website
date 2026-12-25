import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { redactTraceText, traceContainsSecrets } from '../lib/trace-redact.mjs';

const repoRoot = path.resolve(import.meta.dirname, '../../..');

function runRedact(searchRoot: string) {
  return execFileSync('node', ['scripts/ci/redact-playwright-traces.mjs', searchRoot], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
}

describe('playwright trace redaction', () => {
  it('strips passwords, tokens, cookies, and API keys from trace text', () => {
    const source = [
      '{"password":"Example-Pass-1!"}',
      'Authorization: Bearer abc.def.ghiJKLmnop',
      '{"idToken":"aaa.bbb.ccc","refreshToken":"rrr.sss.ttt","access_token":"tok_live_example"}',
      '{"id_token":"ddd.eee.fff","refresh_token":"uuu.vvv.www","access_token":"tok_refresh_example"}',
      'id_token=ddd.eee.fff&refresh_token=uuu.vvv.www',
      'Cookie: session=secret-cookie',
      'password=Example-Pass-1!&idToken=aaa.bbb.ccc',
      '{"apiKey":"AIzaSyEXAMPLEPublicKeyValue123456"}',
    ].join('\n');
    const redacted = redactTraceText(source);
    expect(redacted).not.toContain('Example-Pass-1!');
    expect(redacted).not.toContain('abc.def.ghiJKLmnop');
    expect(redacted).not.toContain('aaa.bbb.ccc');
    expect(redacted).not.toContain('rrr.sss.ttt');
    expect(redacted).not.toContain('tok_live_example');
    expect(redacted).not.toContain('ddd.eee.fff');
    expect(redacted).not.toContain('uuu.vvv.www');
    expect(redacted).not.toContain('tok_refresh_example');
    expect(redacted).not.toContain('secret-cookie');
    expect(redacted).not.toContain('AIzaSyEXAMPLEPublicKeyValue123456');
    expect(traceContainsSecrets(redacted)).toBe(false);
  });

  it('detects leftover secrets', () => {
    expect(traceContainsSecrets('{"password":"Example-Pass-1!"}')).toBe(true);
    expect(traceContainsSecrets('{"idToken":"aaa.bbb.ccc"}')).toBe(true);
    expect(traceContainsSecrets('{"id_token":"aaa.bbb.cccdddd"}')).toBe(true);
    expect(traceContainsSecrets('id_token=aaa.bbb.cccdddd')).toBe(true);
    expect(traceContainsSecrets('Cookie: session=secret-cookie')).toBe(true);
    expect(traceContainsSecrets('{"text":"{\\"idToken\\":\\"aaa.bbb.ccc\\"}"}')).toBe(true);
    expect(traceContainsSecrets(JSON.stringify({
      headers: [{ name: 'Cookie', value: 'session=secret-cookie' }],
      cookies: [{ name: 'session', value: 'secret-cookie', path: '/', domain: '127.0.0.1' }],
      postData: { params: [{ name: 'refresh_token', value: 'rrr.sss.ttt' }] },
    }))).toBe(true);
    expect(traceContainsSecrets('{"name":"Cookie","value":"session=secret-cookie"}')).toBe(true);
  });

  it('redacts HAR name/value cookie and form records', () => {
    const source = JSON.stringify({
      log: {
        entries: [{
          request: {
            headers: [
              { name: 'Cookie', value: 'session=secret-cookie' },
              { name: 'Authorization', value: 'Bearer abc.def.ghiJKLmnop' },
            ],
            cookies: [{ name: 'session', value: 'secret-cookie', path: '/', domain: '127.0.0.1' }],
            queryString: [{ name: 'apiKey', value: 'AIzaSyEXAMPLEPublicKeyValue123456' }],
            formData: [{ name: 'idToken', value: 'aaa.bbb.cccdddd' }],
            postData: {
              mimeType: 'application/x-www-form-urlencoded',
              params: [
                { name: 'refresh_token', value: 'rrr.sss.ttt' },
                { name: 'password', value: 'not-the-fixture-password' },
              ],
            },
          },
          response: {
            headers: [{ name: 'Set-Cookie', value: 'session=secret-cookie; Path=/' }],
            cookies: [{ name: 'session', value: 'secret-cookie' }],
          },
        }],
      },
    });
    const redacted = redactTraceText(source);
    expect(redacted).not.toContain('secret-cookie');
    expect(redacted).not.toContain('abc.def.ghiJKLmnop');
    expect(redacted).not.toContain('rrr.sss.ttt');
    expect(redacted).not.toContain('not-the-fixture-password');
    expect(redacted).not.toContain('AIzaSyEXAMPLEPublicKeyValue123456');
    expect(redacted).not.toContain('aaa.bbb.cccdddd');
    expect(traceContainsSecrets(source)).toBe(true);
    expect(traceContainsSecrets(redacted)).toBe(false);
  });

  it('redacts nested HAR records, cookie maps, and header tuples', () => {
    const nested = JSON.stringify({
      requestHeaders: [['Cookie', 'session=secret-cookie']],
      cookies: { session: 'secret-cookie' },
      extraHTTPHeaders: [{ value: 'Bearer abc.def.ghiJKLmnop', name: 'Authorization' }],
      formData: [{ name: 'password', value: 'not-the-fixture-password' }],
    });
    const source = `${JSON.stringify({ type: 'resource-snapshot', snapshot: { text: nested } })}\n${JSON.stringify({
      type: 'resource-snapshot',
      snapshot: {
        request: {
          headers: [{ name: 'Cookie', value: 'session=secret-cookie' }],
          queryString: [{ name: 'refresh_token', value: 'rrr.sss.ttt' }],
        },
      },
    })}\n`;
    const redacted = redactTraceText(source);
    expect(redacted).not.toContain('secret-cookie');
    expect(redacted).not.toContain('abc.def.ghiJKLmnop');
    expect(redacted).not.toContain('not-the-fixture-password');
    expect(redacted).not.toContain('rrr.sss.ttt');
    expect(traceContainsSecrets(source)).toBe(true);
    expect(traceContainsSecrets(redacted)).toBe(false);
  });

  it('redacts snake-case ID tokens in token-refresh response bodies', () => {
    const source = JSON.stringify({
      type: 'resource-snapshot',
      snapshot: {
        request: {
          postData: {
            mimeType: 'application/x-www-form-urlencoded',
            text: 'grant_type=refresh_token&refresh_token=rrr.sss.ttt',
            params: [{ name: 'refresh_token', value: 'rrr.sss.ttt' }],
          },
        },
        response: {
          content: {
            text: JSON.stringify({
              access_token: 'tok_live_example',
              expires_in: '3600',
              token_type: 'Bearer',
              refresh_token: 'rrr.sss.ttt',
              id_token: 'aaa.bbb.cccdddd',
              user_id: 'owner',
              project_id: 'demo-website-browser-test',
            }),
          },
        },
      },
    });
    const redacted = redactTraceText(source);
    expect(redacted).not.toContain('aaa.bbb.cccdddd');
    expect(redacted).not.toContain('rrr.sss.ttt');
    expect(redacted).not.toContain('tok_live_example');
    expect(traceContainsSecrets(source)).toBe(true);
    expect(traceContainsSecrets(redacted)).toBe(false);
  });

  it('redacts JSON-encoded request bodies inside network entries', () => {
    const source = JSON.stringify({
      type: 'resource-snapshot',
      snapshot: {
        request: {
          postData: {
            mimeType: 'application/json',
            text: JSON.stringify({
              email: 'owner@example.com',
              password: 'Example-Pass-1!',
              returnSecureToken: true,
            }),
          },
        },
        response: {
          content: {
            text: JSON.stringify({ idToken: 'aaa.bbb.cccdddd', refreshToken: 'rrr.sss.ttt' }),
          },
        },
      },
    });
    const redacted = redactTraceText(source);
    expect(redacted).not.toContain('Example-Pass-1!');
    expect(redacted).not.toContain('aaa.bbb.cccdddd');
    expect(redacted).not.toContain('rrr.sss.ttt');
    expect(traceContainsSecrets(source)).toBe(true);
    expect(traceContainsSecrets(redacted)).toBe(false);
  });

  it('redacts extensionless Playwright resource bodies inside a zip', () => {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-fixture-'));
    const search = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-search-'));
    try {
      const resources = path.join(work, 'resources');
      fs.mkdirSync(resources);
      const resourceName = 'a'.repeat(40);
      fs.writeFileSync(
        path.join(resources, resourceName),
        '{"password":"Example-Pass-1!","idToken":"aaa.bbb.cccdddd"}',
      );
      fs.writeFileSync(
        path.join(resources, `${'b'.repeat(40)}`),
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      );
      const zipPath = path.join(search, 'trace.zip');
      execFileSync('zip', ['-qr', zipPath, '.'], { cwd: work });
      runRedact(search);
      const extracted = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-out-'));
      try {
        execFileSync('unzip', ['-qo', zipPath, '-d', extracted]);
        const body = fs.readFileSync(path.join(extracted, 'resources', resourceName), 'utf8');
        expect(body).not.toContain('Example-Pass-1!');
        expect(body).not.toContain('aaa.bbb.cccdddd');
        expect(traceContainsSecrets(body)).toBe(false);
        expect(fs.readFileSync(path.join(extracted, 'resources', 'b'.repeat(40)))).toEqual(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        );
      } finally {
        fs.rmSync(extracted, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
      fs.rmSync(search, { recursive: true, force: true });
    }
  });

  it('redacts gzip-compressed textual resource bodies', () => {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-gzip-'));
    const search = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-gzip-search-'));
    try {
      const resources = path.join(work, 'resources');
      fs.mkdirSync(resources);
      const resourceName = 'c'.repeat(40);
      fs.writeFileSync(
        path.join(resources, resourceName),
        zlib.gzipSync(Buffer.from('{"password":"Example-Pass-1!","refreshToken":"rrr.sss.ttt"}')),
      );
      const zipPath = path.join(search, 'trace.zip');
      execFileSync('zip', ['-qr', zipPath, '.'], { cwd: work });
      runRedact(search);
      const extracted = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-gzip-out-'));
      try {
        execFileSync('unzip', ['-qo', zipPath, '-d', extracted]);
        const body = zlib.gunzipSync(fs.readFileSync(path.join(extracted, 'resources', resourceName))).toString('utf8');
        expect(body).not.toContain('Example-Pass-1!');
        expect(body).not.toContain('rrr.sss.ttt');
        expect(traceContainsSecrets(body)).toBe(false);
      } finally {
        fs.rmSync(extracted, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
      fs.rmSync(search, { recursive: true, force: true });
    }
  });

  it('redacts nested JSON request bodies inside a zip network entry', () => {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-network-'));
    const search = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-network-search-'));
    try {
      fs.writeFileSync(
        path.join(work, 'trace.network'),
        `${JSON.stringify({
          type: 'resource-snapshot',
          snapshot: {
            request: {
              postData: {
                mimeType: 'application/json',
                text: JSON.stringify({ password: 'Example-Pass-1!', email: 'owner@example.com' }),
              },
            },
            response: {
              content: { text: JSON.stringify({ idToken: 'aaa.bbb.cccdddd' }) },
            },
          },
        })}\n`,
      );
      const zipPath = path.join(search, 'trace.zip');
      execFileSync('zip', ['-qr', zipPath, '.'], { cwd: work });
      runRedact(search);
      const extracted = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-network-out-'));
      try {
        execFileSync('unzip', ['-qo', zipPath, '-d', extracted]);
        const body = fs.readFileSync(path.join(extracted, 'trace.network'), 'utf8');
        expect(body).not.toContain('Example-Pass-1!');
        expect(body).not.toContain('aaa.bbb.cccdddd');
        expect(traceContainsSecrets(body)).toBe(false);
      } finally {
        fs.rmSync(extracted, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
      fs.rmSync(search, { recursive: true, force: true });
    }
  });

  it('redacts snake-case ID tokens inside a zip network entry', () => {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-idtoken-'));
    const search = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-idtoken-search-'));
    try {
      fs.writeFileSync(
        path.join(work, 'trace.network'),
        `${JSON.stringify({
          type: 'resource-snapshot',
          snapshot: {
            response: {
              content: {
                text: JSON.stringify({
                  access_token: 'tok_live_example',
                  refresh_token: 'rrr.sss.ttt',
                  id_token: 'aaa.bbb.cccdddd',
                }),
              },
            },
          },
        })}\n`,
      );
      const zipPath = path.join(search, 'trace.zip');
      execFileSync('zip', ['-qr', zipPath, '.'], { cwd: work });
      runRedact(search);
      const extracted = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-idtoken-out-'));
      try {
        execFileSync('unzip', ['-qo', zipPath, '-d', extracted]);
        const body = fs.readFileSync(path.join(extracted, 'trace.network'), 'utf8');
        expect(body).not.toContain('aaa.bbb.cccdddd');
        expect(body).not.toContain('rrr.sss.ttt');
        expect(body).not.toContain('tok_live_example');
        expect(traceContainsSecrets(body)).toBe(false);
      } finally {
        fs.rmSync(extracted, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
      fs.rmSync(search, { recursive: true, force: true });
    }
  });

  it('redacts HAR name/value records inside a zip network entry', () => {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-har-'));
    const search = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-har-search-'));
    try {
      fs.writeFileSync(
        path.join(work, 'trace.network'),
        `${JSON.stringify({
          type: 'resource-snapshot',
          snapshot: {
            request: {
              headers: [{ name: 'Cookie', value: 'session=secret-cookie' }],
              cookies: [{ name: 'session', value: 'secret-cookie', path: '/', domain: '127.0.0.1' }],
              queryString: [{ name: 'apiKey', value: 'AIzaSyEXAMPLEPublicKeyValue123456' }],
              postData: {
                mimeType: 'application/x-www-form-urlencoded',
                params: [{ name: 'refresh_token', value: 'rrr.sss.ttt' }],
              },
            },
            response: {
              headers: [{ name: 'Set-Cookie', value: 'session=secret-cookie; Path=/' }],
            },
          },
        })}\n`,
      );
      const zipPath = path.join(search, 'trace.zip');
      execFileSync('zip', ['-qr', zipPath, '.'], { cwd: work });
      runRedact(search);
      const extracted = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-har-out-'));
      try {
        execFileSync('unzip', ['-qo', zipPath, '-d', extracted]);
        const body = fs.readFileSync(path.join(extracted, 'trace.network'), 'utf8');
        expect(body).not.toContain('secret-cookie');
        expect(body).not.toContain('rrr.sss.ttt');
        expect(body).not.toContain('AIzaSyEXAMPLEPublicKeyValue123456');
        expect(traceContainsSecrets(body)).toBe(false);
      } finally {
        fs.rmSync(extracted, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
      fs.rmSync(search, { recursive: true, force: true });
    }
  });

  it('fails closed when a zip entry cannot be inspected safely', () => {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-bad-'));
    const search = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-bad-search-'));
    try {
      const resources = path.join(work, 'resources');
      fs.mkdirSync(resources);
      fs.writeFileSync(path.join(resources, 'd'.repeat(40)), Buffer.from([0x1f, 0x8b, 0x00, 0x01]));
      const zipPath = path.join(search, 'trace.zip');
      execFileSync('zip', ['-qr', zipPath, '.'], { cwd: work });
      expect(() => runRedact(search)).toThrow();
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
      fs.rmSync(search, { recursive: true, force: true });
    }
  });
});
