import { describe, expect, it } from 'vitest';
import {
  BROWSER_TEST_PROJECT_ID,
  assertEmulatorRuntime,
  browserEmulatorsRequested,
  isLoopbackHostname,
  resolveClientFirebaseConfig,
} from './firebaseEmulators';

const production = {
  apiKey: 'public',
  projectId: 'jlb-calorietracker',
  authDomain: 'jlb-calorietracker.firebaseapp.com',
  storageBucket: 'jlb-calorietracker.firebasestorage.app',
};

describe('firebase emulator guards', () => {
  it('leaves the production config unchanged unless the test flag is set', () => {
    expect(browserEmulatorsRequested(undefined)).toBe(false);
    expect(resolveClientFirebaseConfig(production, false)).toEqual(production);
  });

  it('rewrites only the demo project identifiers when emulators are requested', () => {
    expect(resolveClientFirebaseConfig(production, true)).toEqual({
      ...production,
      projectId: BROWSER_TEST_PROJECT_ID,
      authDomain: `${BROWSER_TEST_PROJECT_ID}.firebaseapp.com`,
      storageBucket: `${BROWSER_TEST_PROJECT_ID}.appspot.com`,
    });
  });

  it('allows loopback hosts and rejects any other host', () => {
    expect(isLoopbackHostname('127.0.0.1')).toBe(true);
    expect(isLoopbackHostname('localhost')).toBe(true);
    expect(isLoopbackHostname('jamesberto.com')).toBe(false);
    expect(() => assertEmulatorRuntime({ requested: true, hostname: 'jamesberto.com' })).toThrow(/loopback/);
    expect(() => assertEmulatorRuntime({ requested: true, hostname: '127.0.0.1' })).not.toThrow();
    expect(() => assertEmulatorRuntime({ requested: false, hostname: 'jamesberto.com' })).not.toThrow();
  });
});
