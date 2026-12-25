import { CATALOGUES } from './lib/catalogue.mjs';
import { loadProductManifest } from './lib/load-manifest.mjs';
import { resolveExpectedSmokeSha } from './lib/release-sha.mjs';
import { allowedProbeUrl, followSameOriginRedirects, scriptChunks } from './lib/smoke.mjs';
import {
  evaluateShaCheck,
  liveReleaseSha,
  parseReadinessBody,
  readinessRevealsSecrets,
  routeFailureRate,
} from './lib/smoke-release.mjs';
const args = process.argv.slice(2), options = {};
for (let i = 0; i < args.length; i += 2) {
  if (!['--profile', '--base-url', '--target'].includes(args[i]) || !args[i + 1]) { console.error('Invalid smoke arguments'); process.exit(2); }
  options[args[i].slice(2)] = args[i + 1];
}
let base;
const targets = { production: 'https://jamesberto.com', 'workers-dev': 'https://jamesberto-website.arkkahdarkkahd.workers.dev' };
try {
  if (options.profile === 'local' && !options.target) {
    base = new URL(options['base-url']);
    if (!['127.0.0.1', 'localhost'].includes(base.hostname) || base.protocol !== 'http:' || base.username || base.password || base.pathname !== '/' || base.search || base.hash) throw Error();
  } else if (options.profile === 'deployed' && !options['base-url'] && Object.hasOwn(targets, options.target)) base = new URL(targets[options.target]);
  else throw Error();
} catch { console.error('Only local loopback URLs or the two deployed targets are allowed'); process.exit(2); }
let failed = false;
let routeTotal = 0;
let routeFailed = 0;
const cache = new Map();
async function request(pathOrUrl, method = 'GET') {
  const url = allowedProbeUrl(base, pathOrUrl);
  if (!url) return { status: 0, headers: new Headers(), body: '' };
  const key = `${method} ${url.href}`;
  if (cache.has(key)) return cache.get(key);
  // No redirects: a public endpoint cannot redirect a probe to another host.
  let result;
  try {
    const response = await fetch(url, { method, redirect: 'manual', signal: AbortSignal.timeout(15000) });
    result = { status: response.status, headers: response.headers, body: await response.text() };
  } catch { result = { status: 0, headers: new Headers(), body: '' }; }
  cache.set(key, result);
  return result;
}
async function requestFollowingSameOrigin(path) {
  // Catalogue hrefs still use /index.html; Workers static assets canonicalize
  // those to a trailing-slash 307 on the same host. Follow that hop, then
  // require the landed page to be 200. Off-host redirects stay failures.
  return followSameOriginRedirects({ allowedBase: base, start: path, request });
}
function check(ok, method, path, status, name) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${method} ${path} ${status} ${name}`);
  if (!ok) failed = true;
}
function checkRoute(ok, method, path, status, name) {
  routeTotal += 1;
  if (!ok) routeFailed += 1;
  check(ok, method, path, status, name);
}
const manifest = await loadProductManifest();
const catalogues = Object.fromEntries(CATALOGUES.map((path) => [path, manifest.catalogueHrefs(path.slice(1))]));
const paths = [...new Set(['/', ...CATALOGUES, '/style-guide', ...Object.values(catalogues).flat(), '/shared-styles.css'])];
for (const path of paths) {
  const response = await requestFollowingSameOrigin(path);
  checkRoute(response.status === 200 && !/EvalError|Code generation from strings/.test(response.body), 'GET', path, response.status, 'route');
}
for (const [path, hrefs] of Object.entries(catalogues)) {
  const response = await request(path);
  for (const href of hrefs) check(response.body.includes(`href="${href}"`) || response.body.includes(`href='${href}'`), 'GET', path, response.status, `server-html-link:${href}`);
}
for (const path of ['/trips/JapanTrip.html', '/tools/cifi-research-estimator', ...(options.profile === 'deployed' ? ['/tools/CalorieTracker/node_modules/vitest/package.json'] : [])]) {
  const response = await request(path);
  check(response.status === 404, 'GET', path, response.status, 'private-path-absent');
}
{
  const titles = { '/games': 'Games', '/tools': 'Tools', '/trips': 'Trips', '/style-guide': 'Style Guide' };
  for (const [path, title] of Object.entries(titles)) {
    const response = await request(path);
    check(response.status === 200 && response.body.includes(`<title>${title} • James Berto</title>`), 'GET', path, response.status, `document-title:${title}`);
  }
}
for (const path of ['/', '/tools/social-security/index.html']) {
  const response = await requestFollowingSameOrigin(path);
  check(response.status === 200 && response.headers.get('x-content-type-options') === 'nosniff' && !!response.headers.get('referrer-policy'), 'GET', path, response.status, 'security-headers');
}
{
  const path = '/api/transcriber/status', response = await request(path);
  let body;
  try { body = JSON.parse(response.body); } catch { /* reported without the body below */ }
  check(response.status === 200 && body?.signedIn === false && body.transcribeKeyConfigured === null && body.correctionKeyConfigured === null, 'GET', path, response.status, 'unauthenticated-status');
}
{
  const path = '/api/transcriber/transcribe', response = await request(path, 'POST');
  check([401, 403].includes(response.status), 'POST', path, response.status, 'auth-before-work');
}
{
  // Probe the map for every chunk referenced by any smoked page, not just the first one on /.
  const chunks = new Set();
  for (const path of paths) for (const chunk of scriptChunks((await requestFollowingSameOrigin(path)).body)) chunks.add(chunk);
  if (!chunks.size) check(false, 'GET', '/', (await request('/')).status, 'source-map-chunk-discovery');
  for (const chunk of [...chunks].sort()) {
    const path = `${chunk}.map`, response = await request(path);
    check(response.status === 404, 'GET', path, response.status, 'source-map-absent');
  }
}
{
  const path = '/api/ready';
  const response = await request(path);
  const parsed = parseReadinessBody(response.body);
  const endpointPresent = response.status === 200 && parsed?.ready === true;
  if (options.profile === 'local' || endpointPresent) {
    const safe = endpointPresent && !readinessRevealsSecrets(parsed, response.body);
    check(safe, 'GET', path, response.status, 'readiness-no-secrets');
  } else if (response.status === 404) {
    console.log(`SKIP GET ${path} ${response.status} readiness-not-on-this-release`);
  } else {
    check(false, 'GET', path, response.status, 'readiness-no-secrets');
  }
  const sha = evaluateShaCheck({
    liveSha: liveReleaseSha({ body: response.body, headers: response.headers }),
    expectedSha: resolveExpectedSmokeSha(),
    endpointPresent,
  });
  if (sha.result === 'skip') console.log(`SKIP GET ${path} ${response.status} release-sha:${sha.reason}`);
  else check(sha.result === 'pass', 'GET', path, response.status, `release-sha:${sha.reason}`);
}
if (options.profile === 'deployed') {
  const response = await request('/');
  console.log(`PASS GET / ${response.status} x-opennext-cache:${response.headers.has('x-opennext-cache') ? 'present' : 'absent'}-informational`);
}
{
  const rate = routeFailureRate(routeFailed, routeTotal);
  console.log(`ROUTE_FAILURE_RATE ${rate.failed}/${rate.total}`);
  if (rate.alert) {
    console.log('ALERT route-failure-rate');
    failed = true;
  } else {
    console.log('PASS route-failure-rate');
  }
}
if (failed) console.log('ALERT smoke-failure');
console.log(`SMOKE ${failed ? 'FAIL' : 'PASS'}`);
process.exitCode = failed ? 1 : 0;
