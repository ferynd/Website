import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getSharedFirebaseApp } from '@/app/lib/firebaseApp';

// Reuse the same Firebase project used by all other tools on this site.
const app = getSharedFirebaseApp();

export const db = getFirestore(app);
export const auth = getAuth(app);
