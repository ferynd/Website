import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const suite = process.argv.includes('--suite') ? process.argv[process.argv.indexOf('--suite') + 1] : 'public';
if (!['public', 'auth', 'concurrency'].includes(suite)) {
  console.error('usage: run-playwright.mjs --suite public|auth|concurrency');
  process.exit(2);
}

const port = suite === 'public' ? 3100 : 3101;
const baseURL = `http://127.0.0.1:${port}`;
const children = [];

function run(command, args, options = {}) {
  const child = spawn(command, args, { stdio: 'inherit', detached: true, ...options });
  children.push(child);
  return child;
}

function waitForExit(child) {
  return new Promise((resolve, reject) => {
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${child.spawnargs.join(' ')} exited ${code}`))));
    child.on('error', reject);
  });
}

async function waitForHttp(url, attempts = 90, ready = (response) => response.ok || response.status === 404) {
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url);
      if (ready(response)) return;
    } catch { /* retry */ }
    await delay(1000);
  }
  throw new Error(`timed out waiting for ${url}`);
}

async function waitForEmulators() {
  await waitForHttp('http://127.0.0.1:9099/', 90, (response) => response.ok);
  await waitForHttp('http://127.0.0.1:8081/', 90, (response) => response.ok);
}

async function waitForPortFree(port, attempts = 30) {
  for (let i = 0; i < attempts; i++) {
    try {
      await fetch(`http://127.0.0.1:${port}/`);
    } catch {
      return;
    }
    await delay(500);
  }
  throw new Error(`port ${port} is still in use`);
}

function stopAll() {
  for (const child of children) {
    if (!child.pid) continue;
    try { process.kill(-child.pid, 'SIGTERM'); } catch { try { child.kill('SIGTERM'); } catch { /* already gone */ } }
  }
}

process.on('exit', stopAll);
process.on('SIGINT', () => { stopAll(); process.exit(130); });

try {
  if (suite !== 'public') {
    if (process.env.NEXT_PUBLIC_FIREBASE_EMULATORS !== '1') {
      throw new Error('auth/concurrency suites require NEXT_PUBLIC_FIREBASE_EMULATORS=1 in the built app');
    }
    await waitForPortFree(9099);
    await waitForPortFree(8081);
    run('node', ['--require', './scripts/emulator-proxy.cjs', './node_modules/firebase-tools/lib/bin/firebase.js',
      'emulators:start', '--config', 'firebase.browser-test.json', '--project', 'demo-website-browser-test',
      '--only', 'auth,firestore,storage'], { env: { ...process.env, FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099' } });
    await waitForEmulators();
    let seeded = false;
    for (let attempt = 0; attempt < 5 && !seeded; attempt++) {
      const seed = spawn('npx', ['vite-node', 'scripts/ci/seed-browser-personas.mjs'], { stdio: 'inherit' });
      try {
        await waitForExit(seed);
        seeded = true;
      } catch (error) {
        if (attempt === 4) throw error;
        await delay(1000);
        await waitForEmulators();
      }
    }
  }

  if (!process.env.PLAYWRIGHT_SKIP_SERVER) {
    run('npx', ['next', 'start', '-p', String(port)], {
      env: {
        ...process.env,
        NEXT_PUBLIC_FIREBASE_EMULATORS: suite === 'public' ? '' : '1',
      },
    });
    await waitForHttp(baseURL);
  }

  const testDir = suite === 'public' ? 'tests/browser/public' : suite === 'auth' ? 'tests/browser/auth' : 'tests/browser/concurrency';
  const playwright = spawn('npx', ['playwright', 'test', testDir], {
    stdio: 'inherit',
    env: { ...process.env, PLAYWRIGHT_BASE_URL: baseURL },
  });
  const code = await new Promise((resolve) => playwright.on('exit', resolve));
  const redact = spawn('node', ['scripts/ci/redact-playwright-traces.mjs', 'test-results'], { stdio: 'inherit' });
  await waitForExit(redact);
  stopAll();
  process.exit(code ?? 1);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  stopAll();
  process.exit(1);
}
