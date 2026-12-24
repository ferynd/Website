import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const exec = promisify(execFile);
import { cataloguePageErrors, manifestCatalogueErrors } from './lib/catalogue.mjs';
import { docLinkErrors, hasBackLink } from './lib/docs.mjs';
import { allowlistErrors, scanSensitive, secretFile, unexpectedSensitive } from './lib/sensitive.mjs';
import { inventoryErrors, staticPageErrors, staticSinkErrors } from './lib/static-safety.mjs';
import { loadProductManifest } from './lib/load-manifest.mjs';

const RULES = ['catalogue', 'back-links', 'docs', 'secret-files', 'sensitive', 'manifest', 'static-safety', 'inventory'];
const args = process.argv.slice(2);
let only, root = process.cwd();
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--only' && args[i + 1]) only = args[++i];
  else if (args[i] === '--root' && args[i + 1]) root = path.resolve(args[++i]);
  else { console.error(`usage: check-docs-manifest.mjs [--only ${RULES.join('|')}] [--root dir]`); process.exit(2); }
}
if (only && !RULES.includes(only)) process.exit(2);
const repo = (await exec('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' })).stdout.trim();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const exists = (file) => fs.existsSync(path.join(root, file));
const inRepo = root === repo;
function walk(dir, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const name = `${prefix}${entry.name}`;
    if (entry.isSymbolicLink()) return [];
    return entry.isDirectory() ? walk(path.join(dir, entry.name), `${name}/`) : [name];
  });
}
const tracked = (await exec('git', ['ls-files', '-z'], { cwd: repo, encoding: 'utf8' })).stdout.split('\0').filter(Boolean);
// Include new worktree files so local checks also cover changes before git add.
const files = inRepo ? [...new Set((await exec('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: repo, encoding: 'utf8' })).stdout.split('\0').filter(Boolean))].filter(exists) : walk(root);
const allowlist = JSON.parse(fs.readFileSync(path.join(repo, '.github/ci/sensitive-allowlist.json'), 'utf8'));
const errors = [];
const run = (rule, fn) => { if (!only || only === rule) errors.push(...fn()); };
const runAsync = async (rule, fn) => { if (!only || only === rule) errors.push(...await fn()); };

const needsManifest = !only || ['catalogue', 'manifest', 'static-safety', 'inventory', 'back-links'].includes(only);
let manifestModule = null;
if (needsManifest && fs.existsSync(path.join(repo, 'app/lib/productManifest.ts'))) {
  manifestModule = await loadProductManifest();
}

await runAsync('manifest', async () => {
  if (!manifestModule) return ['manifest: app/lib/productManifest.ts is missing'];
  try {
    manifestModule.assertProductManifest(manifestModule.PRODUCT_MANIFEST);
    return [];
  } catch (error) {
    return [`manifest: ${error instanceof Error ? error.message : 'invalid'}`];
  }
});

run('catalogue', () => {
  const pages = Object.fromEntries(['app/page.tsx', 'app/tools/page.tsx', 'app/games/page.tsx', 'app/trips/page.tsx']
    .filter(exists)
    .map((file) => [file, read(file)]));
  if (!manifestModule) return ['catalogue: product manifest is missing'];
  const manifest = manifestModule.PRODUCT_MANIFEST;
  return [
    ...manifestCatalogueErrors(manifest, exists, files),
    ...cataloguePageErrors(pages, manifest),
  ];
});

run('back-links', () => {
  const missing = files.filter((file) => /^public\/.*\/index\.html$/.test(file) && !hasBackLink(read(file))).map((file) => `back-link: ${file}`);
  if (!manifestModule) return missing;
  for (const item of manifestModule.liveManifestItems()) {
    if (item.implementationType !== 'static-html' || !item.backLink) continue;
    const file = `public${item.route}`;
    if (!exists(file)) continue;
    const href = item.backLink.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!new RegExp(`<a\\b[^>]*\\bhref\\s*=\\s*['"]${href}['"]`, 'i').test(read(file))) {
      missing.push(`back-link: ${file} missing ${item.backLink}`);
    }
  }
  return missing;
});

run('docs', () => files.filter((file) => /^(?:README|AGENTS|CLAUDE|ARCHITECTURE|SECURITY|BACKLOG|CONTRIBUTING)\.md$|^(?:backlogs|docs)\/.+\.md$/.test(file))
  .flatMap((file) => docLinkErrors(file, read(file), exists, { checkCodePaths: !/-completed\.md$/.test(file), read })));

run('inventory', () => {
  if (!manifestModule) return ['docs-inventory: product manifest is missing'];
  const expected = manifestModule.inventoryMarkdown(manifestModule.PRODUCT_MANIFEST);
  if (!exists('docs/product-inventory.md')) return ['docs-inventory: docs/product-inventory.md is missing'];
  const actual = read('docs/product-inventory.md');
  const errors = inventoryErrors(actual, manifestModule.PRODUCT_MANIFEST);
  if (actual !== expected) errors.push('docs-inventory: docs/product-inventory.md is stale');
  for (const doc of ['ARCHITECTURE.md', 'README.md'].filter(exists)) {
    const source = read(doc);
    for (const item of manifestModule.catalogueHrefs()) {
      if (!source.includes(item)) errors.push(`docs-inventory: ${doc} missing catalogue route ${item}`);
    }
    if (/JapanTrip\.html/.test(source) && !/removed|retired|absent|no longer/i.test(source)) {
      errors.push(`docs-inventory: ${doc} still presents the retired Japan itinerary`);
    }
  }
  return errors;
});

run('static-safety', () => {
  if (!inRepo && !files.some((file) => file.startsWith('public/'))) return [];
  const found = [];
  const liveStatic = manifestModule
    ? manifestModule.liveManifestItems().filter((item) => item.implementationType === 'static-html')
    : [];
  for (const item of liveStatic) {
    const file = `public${item.route}`;
    if (exists(file)) found.push(...staticPageErrors(file, read(file), item));
  }
  for (const file of files.filter((name) => /^public\/.*\.(?:html|js)$/.test(name) && !/\.test\.js$/.test(name) && !name.includes('/node_modules/'))) {
    found.push(...staticSinkErrors(file, read(file)));
  }
  if (exists('public/trips/JapanTrip.html')) found.push('sensitive-artifact: public/trips/JapanTrip.html');
  return found;
});

run('secret-files', () => (inRepo ? tracked : files).filter(secretFile).map((file) => `secret-file: ${file}`));
run('sensitive', () => {
  const hits = files.flatMap((file) => {
    const data = fs.readFileSync(path.join(root, file));
    return data.includes(0) ? [] : scanSensitive(file, data.toString('utf8'));
  });
  return [...allowlistErrors(allowlist.entries), ...unexpectedSensitive(hits, allowlist.entries).map(({ file, pattern }) => `sensitive:${pattern}: ${file}`)];
});
for (const error of [...new Set(errors)]) console.error(`FAIL ${error}`);
console.log(`DOCS ${errors.length ? 'FAIL' : 'PASS'}`);
process.exitCode = errors.length ? 1 : 0;
