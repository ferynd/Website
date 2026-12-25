/**
 * Loopback-only Firebase emulator wiring for AR-18 browser tests.
 * Production builds leave NEXT_PUBLIC_FIREBASE_EMULATORS unset, so this
 * module never redirects Auth, Firestore, or Storage away from the live
 * project unless a test build opted in and the page is served on loopback.
 */

export const BROWSER_TEST_PROJECT_ID = 'demo-website-browser-test';
export const AUTH_EMULATOR_HOST = '127.0.0.1';
export const AUTH_EMULATOR_PORT = 9099;
export const FIRESTORE_EMULATOR_PORT = 8081;
export const STORAGE_EMULATOR_PORT = 9198;

export function browserEmulatorsRequested(
  flag: string | undefined = process.env.NEXT_PUBLIC_FIREBASE_EMULATORS,
): boolean {
  return flag === '1';
}

export function isLoopbackHostname(hostname: string | undefined): boolean {
  return hostname === '127.0.0.1' || hostname === 'localhost';
}

export function assertEmulatorRuntime(options: {
  requested: boolean;
  hostname?: string;
}): void {
  if (!options.requested) return;
  if (options.hostname !== undefined && !isLoopbackHostname(options.hostname)) {
    throw new Error('Firebase emulators are restricted to loopback hosts.');
  }
}

export function resolveClientFirebaseConfig<T extends { projectId: string; authDomain: string; storageBucket: string }>(
  production: T,
  requested: boolean = browserEmulatorsRequested(),
): T {
  if (!requested) return production;
  return {
    ...production,
    projectId: BROWSER_TEST_PROJECT_ID,
    authDomain: `${BROWSER_TEST_PROJECT_ID}.firebaseapp.com`,
    storageBucket: `${BROWSER_TEST_PROJECT_ID}.appspot.com`,
  };
}
