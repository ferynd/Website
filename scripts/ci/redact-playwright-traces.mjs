import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { redactTraceText, traceContainsSecrets } from './lib/trace-redact.mjs';

const roots = process.argv.slice(2);
const searchRoots = roots.length ? roots : ['test-results'];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return [full];
  });
}

function isGzip(buf) {
  return buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b;
}

function isKnownBinary(buf) {
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  if (buf.length >= 6 && buf.subarray(0, 3).toString('ascii') === 'GIF') return true;
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return true;
  if (buf.length >= 4 && ['wOFF', 'wOF2', 'OTTO'].includes(buf.subarray(0, 4).toString('ascii'))) return true;
  if (buf.length >= 4 && buf[0] === 0x00 && buf[1] === 0x61 && buf[2] === 0x73 && buf[3] === 0x6d) return true;
  if (buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === '%PDF') return true;
  if (buf.length >= 2 && buf[0] === 0x50 && buf[1] === 0x4b) return true;
  return false;
}

function isProbablyText(buf) {
  if (buf.length === 0) return true;
  const sample = buf.subarray(0, Math.min(buf.length, 8192));
  if (sample.includes(0)) return false;
  let weird = 0;
  for (const byte of sample) {
    if (byte < 9 || (byte > 13 && byte < 32)) weird += 1;
  }
  return weird / sample.length < 0.05;
}

function redactTextBuffer(file, buf) {
  const original = buf.toString('utf8');
  const redacted = redactTraceText(original);
  if (traceContainsSecrets(redacted)) {
    throw new Error(`trace still contains secrets: ${file}`);
  }
  return Buffer.from(redacted, 'utf8');
}

function redactFile(file) {
  const buf = fs.readFileSync(file);
  if (isGzip(buf)) {
    let decoded;
    try {
      decoded = zlib.gunzipSync(buf);
    } catch {
      throw new Error(`cannot inspect gzip trace entry: ${file}`);
    }
    if (!isProbablyText(decoded)) {
      throw new Error(`cannot inspect gzip trace entry safely: ${file}`);
    }
    const redacted = redactTextBuffer(file, decoded);
    fs.writeFileSync(file, zlib.gzipSync(redacted));
    return;
  }
  if (isProbablyText(buf)) {
    const redacted = redactTextBuffer(file, buf);
    if (!redacted.equals(buf)) fs.writeFileSync(file, redacted);
    return;
  }
  if (isKnownBinary(buf)) return;
  throw new Error(`cannot inspect trace entry safely: ${file}`);
}

function redactZip(zipPath) {
  const absoluteZip = path.resolve(zipPath);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-trace-'));
  try {
    execFileSync('unzip', ['-qo', absoluteZip, '-d', tmp]);
    for (const file of walk(tmp)) redactFile(file);
    fs.rmSync(absoluteZip);
    execFileSync('zip', ['-qr', absoluteZip, '.'], { cwd: tmp });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

try {
  let count = 0;
  for (const root of searchRoots) {
    for (const file of walk(root)) {
      if (file.endsWith('.zip')) {
        redactZip(file);
        count += 1;
      } else {
        redactFile(file);
      }
    }
  }
  console.log(`REDACTED_TRACES ${count}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
