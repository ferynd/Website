import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { redactTraceText, traceContainsSecrets } from './lib/trace-redact.mjs';

const roots = process.argv.slice(2);
const searchRoots = roots.length ? roots : ['test-results'];
const TEXT_EXT = new Set(['.json', '.txt', '.html', '.css', '.js', '.mjs', '.network', '.trace', '.stacks']);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return [full];
  });
}

function redactFile(file) {
  const ext = path.extname(file).toLowerCase();
  if (!TEXT_EXT.has(ext) && !file.endsWith('.trace')) return;
  const original = fs.readFileSync(file, 'utf8');
  const redacted = redactTraceText(original);
  if (redacted !== original) fs.writeFileSync(file, redacted);
  if (traceContainsSecrets(fs.readFileSync(file, 'utf8'))) {
    throw new Error(`trace still contains secrets: ${file}`);
  }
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
