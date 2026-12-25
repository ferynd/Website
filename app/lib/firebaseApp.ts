'use client';

import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
import { firebaseConfig } from '@/app/tools/trip-cost/firebaseConfig';
import {
  AUTH_EMULATOR_HOST,
  AUTH_EMULATOR_PORT,
  FIRESTORE_EMULATOR_PORT,
  STORAGE_EMULATOR_PORT,
  assertEmulatorRuntime,
  browserEmulatorsRequested,
  resolveClientFirebaseConfig,
} from './firebaseEmulators';

let emulatorsConnected = false;

function connectEmulatorsOnce(app: FirebaseApp): void {
  if (emulatorsConnected || !browserEmulatorsRequested()) return;
  if (typeof window === 'undefined') return;
  assertEmulatorRuntime({ requested: true, hostname: window.location.hostname });
  connectAuthEmulator(getAuth(app), `http://${AUTH_EMULATOR_HOST}:${AUTH_EMULATOR_PORT}`, { disableWarnings: true });
  connectFirestoreEmulator(getFirestore(app), AUTH_EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);
  connectStorageEmulator(getStorage(app), AUTH_EMULATOR_HOST, STORAGE_EMULATOR_PORT);
  emulatorsConnected = true;
}

/** Shared Firebase app for every Next.js tool. Production stays on the live project. */
export function getSharedFirebaseApp(): FirebaseApp {
  const app = getApps().length ? getApp() : initializeApp(resolveClientFirebaseConfig(firebaseConfig));
  connectEmulatorsOnce(app);
  return app;
}
