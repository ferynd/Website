import { doc, getDoc, runTransaction, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
import { db } from './firebase.js';
import { state } from '../state/store.js';
import { appId } from '../config.js';
import { createMealStore } from '../../../shared/nutrition/mealStore.js';
import { openProfileCache } from '../../../shared/nutrition/profileCache.js';

/**
 * Tracker binding for createMealStore. Mirrors services/ingredientStore.js: the shared store
 * imports no Firebase, and this file supplies the CDN Firestore 11.6.1 port. A save writes
 * meal records and meal versions only. It does not write a diary day or a saved food.
 */
const port = {
    docRef: path => doc(db, path),
    getDoc: async (ref) => { const snap = await getDoc(ref); return snap.exists() ? snap.data() : null; },
    runTransaction: fn => runTransaction(db, tx => fn({
        get: async (ref) => { const snap = await tx.get(ref); return snap.exists() ? snap.data() : null; },
        set: (ref, data) => tx.set(ref, data),
        update: (ref, data) => tx.update(ref, data),
    })),
    serverTimestamp,
};

export async function getMealStore() {
    const ownerUid = state.userId;
    if (!ownerUid)
        throw new Error('Sign in to save a meal');
    const cache = await openProfileCache({ ownerUid });
    return createMealStore({ port, namespace: appId, ownerUid, cache });
}
