/* --- CONFIGURATION: none (namespaces live in lib/namespaces.ts) --- */
/** Shared Firebase app; namespace identity is independent of Firebase initialization. */
'use client';

import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getSharedFirebaseApp } from '@/app/lib/firebaseApp';

const app = getSharedFirebaseApp();

/** Shared initialized Firebase application. */
export { app };
export const auth = getAuth(app);
export const db = getFirestore(app);
