'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  arrayUnion,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Transaction,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import AuthForm from '../trip-cost/components/AuthForm';
import { auth, db, isAdmin, storage } from './lib/firebase';
import {
  mergeParticipant,
  nextCounterValue,
  pendingRolls,
  reviewSlotForUid,
  reviewsComplete,
} from './lib/collaborationWrites';
import {
  coupleDoc,
  dateDoc,
  datesCol,
  DEFAULT_POOL_ITEM,
  DEFAULT_SETTINGS,
  ensureDateNightDefaults,
  modifierDoc,
  modifiersCol,
  rollDoc,
  rollsCol,
  sanitizeRollForWrite,
  settingsDoc,
} from './lib/db';
import { compressFile } from './lib/image';
import type {
  DateNightCoupleDoc,
  DateNightPoolItem,
  DateNightReview,
  DateNightRoll,
  DateNightSettings,
  RollCandidate,
} from './lib/types';

/* ------------------------------------------------------------ */
/* CONFIGURATION: auth defaults + review slots                 */
/* ------------------------------------------------------------ */
const REVIEW_SLOTS: Array<'a' | 'b'> = ['a', 'b'];

interface DateNightContextValue {
  user: User | null;
  authLoading: boolean;
  coupleLoaded: boolean;
  isAdmin: boolean;
  isParticipant: boolean;
  couple: DateNightCoupleDoc | null;
  participantRows: Array<{ uid: string; displayName: string }>;
  reviewSlotNames: Record<'a' | 'b', string>;
  settings: DateNightSettings;
  dates: DateNightPoolItem[];
  modifiers: DateNightPoolItem[];
  rolls: DateNightRoll[];
  pendingRoll: DateNightRoll | null;
  pendingRollCount: number;
  ownReviewSlot: 'a' | 'b' | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  saveItem: (kind: 'date' | 'modifier', payload: Partial<DateNightPoolItem>, id?: string) => Promise<void>;
  deleteItem: (kind: 'date' | 'modifier', id: string) => Promise<void>;
  acceptCandidate: (candidate: RollCandidate, vetoCount: number, operationId?: string) => Promise<void>;
  recordVeto: (candidate: RollCandidate, operationId?: string) => Promise<void>;
  archivePendingRollWithoutReview: (rollId: string) => Promise<void>;
  deleteRoll: (rollId: string) => Promise<void>;
  upsertReview: (rollId: string, slot: 'a' | 'b', review: Omit<DateNightReview, 'submittedAt'>) => Promise<void>;
  addPhoto: (rollId: string, file: File) => Promise<void>;
  markCompleted: (rollId: string) => Promise<void>;
  saveParticipant: (uid: string, displayName: string) => Promise<void>;
}

const DateNightContext = createContext<DateNightContextValue | undefined>(undefined);


const requireParticipantAccess = (user: User | null, couple: DateNightCoupleDoc | null) => {
  const isDateNightParticipant = Boolean(
    user && (isAdmin(user) || (couple?.participantUids ?? []).includes(user.uid)),
  );
  if (!isDateNightParticipant) {
    throw new Error('Only Date Night participants can perform this action.');
  }
};

const newOperationId = () => crypto.randomUUID();

export function DateNightProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [coupleLoaded, setCoupleLoaded] = useState(false);
  const [couple, setCouple] = useState<DateNightCoupleDoc | null>(null);
  const [settings, setSettings] = useState<DateNightSettings>(DEFAULT_SETTINGS);
  const [dates, setDates] = useState<DateNightPoolItem[]>([]);
  const [modifiers, setModifiers] = useState<DateNightPoolItem[]>([]);
  const [rolls, setRolls] = useState<DateNightRoll[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      if (nextUser) {
        void ensureDateNightDefaults(nextUser);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setCouple(null);
      setCoupleLoaded(false);
      setDates([]);
      setModifiers([]);
      setRolls([]);
      return;
    }

    setCoupleLoaded(false);
    const unsubCouple = onSnapshot(coupleDoc(), (snap) => {
      setCouple(snap.exists() ? (snap.data() as DateNightCoupleDoc) : null);
      setCoupleLoaded(true);
    }, () => {
      setCouple(null);
      setCoupleLoaded(true);
    });

    const unsubSettings = onSnapshot(settingsDoc(), (snap) => {
      if (snap.exists()) setSettings({ ...DEFAULT_SETTINGS, ...(snap.data() as Partial<DateNightSettings>) });
    });

    const unsubDates = onSnapshot(query(datesCol(), orderBy('createdAt', 'desc')), (snap) => {
      setDates(snap.docs.map((row) => ({ id: row.id, kind: 'date', ...(row.data() as Omit<DateNightPoolItem, 'id' | 'kind'>) })));
    });

    const unsubModifiers = onSnapshot(query(modifiersCol(), orderBy('createdAt', 'desc')), (snap) => {
      setModifiers(snap.docs.map((row) => ({ id: row.id, kind: 'modifier', ...(row.data() as Omit<DateNightPoolItem, 'id' | 'kind'>) })));
    });

    const unsubRolls = onSnapshot(query(rollsCol(), orderBy('createdAt', 'desc')), (snap) => {
      setRolls(
        snap.docs.map((row) => ({
          id: row.id,
          ...(row.data() as Omit<DateNightRoll, 'id'>),
          modifiers: (row.data().modifiers as DateNightRoll['modifiers']) ?? [],
          reviews: (row.data().reviews as DateNightRoll['reviews']) ?? {},
          photos: (row.data().photos as DateNightRoll['photos']) ?? [],
          vetoCount: Number(row.data().vetoCount ?? 0),
        })),
      );
    });

    return () => {
      unsubCouple();
      unsubSettings();
      unsubDates();
      unsubModifiers();
      unsubRolls();
    };
  }, [user]);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) await updateProfile(cred.user, { displayName });
  }, []);

  const signOutHandler = useCallback(async () => {
    await signOut(auth);
  }, []);

  const saveItem = useCallback(async (kind: 'date' | 'modifier', payload: Partial<DateNightPoolItem>, id?: string) => {
    const editablePayload = {
      ...payload,
      baseWeight: Math.min(5, Math.max(0.1, Number(payload.baseWeight ?? 1))),
      updatedAt: serverTimestamp(),
    };

    if (kind === 'date') {
      if (id) await updateDoc(dateDoc(id), editablePayload);
      else await setDoc(doc(datesCol()), { ...DEFAULT_POOL_ITEM, ...editablePayload, createdAt: serverTimestamp() });
    } else if (id) await updateDoc(modifierDoc(id), editablePayload);
    else await setDoc(doc(modifiersCol()), { ...DEFAULT_POOL_ITEM, ...editablePayload, createdAt: serverTimestamp() });
  }, []);

  const deleteItem = useCallback(async (kind: 'date' | 'modifier', id: string) => {
    await deleteDoc(kind === 'date' ? dateDoc(id) : modifierDoc(id));
  }, []);

  const recordVeto = useCallback(async (candidate: RollCandidate, operationId = newOperationId()) => {
    requireParticipantAccess(user, couple);
    const decisionRef = rollDoc(operationId);
    await runTransaction(db, async (tx) => {
      const existing = await tx.get(decisionRef);
      if (existing.exists()) return;

      const dateRef = dateDoc(candidate.date.id);
      const dateSnap = await tx.get(dateRef);
      if (!dateSnap.exists()) throw new Error('That date idea is no longer in the pool.');
      const modifierSnaps = [];
      for (const modifier of candidate.modifiers) {
        const snap = await tx.get(modifierDoc(modifier.id));
        if (!snap.exists()) throw new Error('A selected modifier is no longer in the pool.');
        modifierSnaps.push({ modifier, snap });
      }

      tx.update(dateRef, {
        timesVetoed: nextCounterValue(dateSnap.data()?.timesVetoed),
        updatedAt: serverTimestamp(),
      });
      for (const { modifier, snap } of modifierSnaps) {
        tx.update(modifierDoc(modifier.id), {
          timesVetoed: nextCounterValue(snap.data()?.timesVetoed),
          updatedAt: serverTimestamp(),
        });
      }
      tx.set(decisionRef, {
        ...sanitizeRollForWrite({
          status: 'vetoed',
          date: { id: candidate.date.id, name: candidate.date.name, rarity: candidate.date.rarity },
          modifiers: candidate.modifiers.map((mod) => ({ id: mod.id, name: mod.name, rarity: mod.rarity })),
          photos: [],
          reviews: {},
          vetoCount: 1,
          operationId,
        } as Omit<DateNightRoll, 'id' | 'createdAt' | 'updatedAt'>),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
  }, [couple, user]);

  const acceptCandidate = useCallback(async (candidate: RollCandidate, vetoCount: number, operationId = newOperationId()) => {
    requireParticipantAccess(user, couple);
    const nowIso = new Date().toISOString();
    const decisionRef = rollDoc(operationId);

    await runTransaction(db, async (tx) => {
      const existing = await tx.get(decisionRef);
      if (existing.exists()) return;

      const settingsSnap = await tx.get(settingsDoc());
      const pendingId = (settingsSnap.data() as DateNightSettings | undefined)?.pendingRollId;
      if (pendingId) {
        const pendingSnap = await tx.get(rollDoc(pendingId));
        if (pendingSnap.exists() && pendingSnap.data()?.status === 'pending-review') {
          throw new Error('A pending date already exists. Finish or archive it before accepting another.');
        }
      } else if (pendingRolls(rolls).length > 0) {
        throw new Error('A pending date already exists. Finish or archive it before accepting another.');
      }

      const dateRef = dateDoc(candidate.date.id);
      const dateSnap = await tx.get(dateRef);
      if (!dateSnap.exists()) throw new Error('That date idea is no longer in the pool.');
      const modifierSnaps = [];
      for (const modifier of candidate.modifiers) {
        const snap = await tx.get(modifierDoc(modifier.id));
        if (!snap.exists()) throw new Error('A selected modifier is no longer in the pool.');
        modifierSnaps.push({ modifier, snap });
      }

      tx.update(dateRef, {
        timesPicked: nextCounterValue(dateSnap.data()?.timesPicked),
        timesAccepted: nextCounterValue(dateSnap.data()?.timesAccepted),
        lastAcceptedAt: nowIso,
        updatedAt: serverTimestamp(),
      });
      for (const { modifier, snap } of modifierSnaps) {
        tx.update(modifierDoc(modifier.id), {
          timesPicked: nextCounterValue(snap.data()?.timesPicked),
          timesAccepted: nextCounterValue(snap.data()?.timesAccepted),
          lastAcceptedAt: nowIso,
          updatedAt: serverTimestamp(),
        });
      }
      tx.set(decisionRef, {
        ...sanitizeRollForWrite({
          status: 'pending-review',
          date: { id: candidate.date.id, name: candidate.date.name, rarity: candidate.date.rarity },
          modifiers: candidate.modifiers.map((mod) => ({ id: mod.id, name: mod.name, rarity: mod.rarity })),
          photos: [],
          reviews: {},
          vetoCount,
          operationId,
        } as Omit<DateNightRoll, 'id' | 'createdAt' | 'updatedAt'>),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      tx.set(settingsDoc(), { pendingRollId: operationId, updatedAt: serverTimestamp() }, { merge: true });
    });
  }, [couple, rolls, user]);

  const clearPendingPointer = async (tx: Transaction, rollId: string) => {
    const settingsSnap = await tx.get(settingsDoc());
    if ((settingsSnap.data() as DateNightSettings | undefined)?.pendingRollId === rollId) {
      tx.set(settingsDoc(), { pendingRollId: null, updatedAt: serverTimestamp() }, { merge: true });
    }
  };

  const archivePendingRollWithoutReview = useCallback(async (rollId: string) => {
    requireParticipantAccess(user, couple);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(rollDoc(rollId));
      if (!snap.exists()) throw new Error('That pending date no longer exists.');
      tx.update(rollDoc(rollId), { status: 'archived-no-review', updatedAt: serverTimestamp() });
      await clearPendingPointer(tx, rollId);
    });
  }, [couple, user]);

  const deleteRoll = useCallback(async (rollId: string) => {
    requireParticipantAccess(user, couple);
    await runTransaction(db, async (tx) => {
      await tx.get(rollDoc(rollId));
      tx.delete(rollDoc(rollId));
      await clearPendingPointer(tx, rollId);
    });
  }, [couple, user]);

  const upsertReview = useCallback(async (rollId: string, slot: 'a' | 'b', review: Omit<DateNightReview, 'submittedAt'>) => {
    requireParticipantAccess(user, couple);
    if (!user) throw new Error('Sign in to save a review.');
    await runTransaction(db, async (tx) => {
      const coupleSnap = await tx.get(coupleDoc());
      const liveCouple = coupleSnap.exists() ? (coupleSnap.data() as DateNightCoupleDoc) : couple;
      const ownSlot = reviewSlotForUid(liveCouple?.participantUids, user.uid);
      if (!ownSlot) throw new Error('Only a Date Night participant can save their own review.');
      if (slot !== ownSlot) throw new Error('You can only save your own review.');
      const rollSnap = await tx.get(rollDoc(rollId));
      if (!rollSnap.exists()) throw new Error('That date no longer exists.');
      const submitted = {
        ...review,
        authorUid: user.uid,
        submittedAt: new Date().toISOString(),
      };
      tx.update(rollDoc(rollId), {
        [`reviews.${ownSlot}`]: submitted,
        [`reviewsByUid.${user.uid}`]: submitted,
        updatedAt: serverTimestamp(),
      });
    });
  }, [couple, user]);

  const addPhoto = useCallback(async (rollId: string, file: File) => {
    requireParticipantAccess(user, couple);
    const prepared = await compressFile(file);
    const storagePath = `artifacts/date-night/uploads/${rollId}/${prepared.hash}.${prepared.extension}`;
    const objectRef = ref(storage, storagePath);
    await uploadBytes(objectRef, prepared.blob, { contentType: prepared.contentType });
    const url = await getDownloadURL(objectRef);

    await updateDoc(rollDoc(rollId), {
      photos: arrayUnion({ url, storagePath, uploadedAt: new Date().toISOString() }),
      updatedAt: serverTimestamp(),
    });
  }, [couple, user]);

  const markCompleted = useCallback(async (rollId: string) => {
    requireParticipantAccess(user, couple);
    await runTransaction(db, async (tx) => {
      const coupleSnap = await tx.get(coupleDoc());
      const liveCouple = coupleSnap.exists() ? (coupleSnap.data() as DateNightCoupleDoc) : couple;
      const rollSnap = await tx.get(rollDoc(rollId));
      if (!rollSnap.exists()) throw new Error('That date no longer exists.');
      const liveRoll = { id: rollSnap.id, ...(rollSnap.data() as Omit<DateNightRoll, 'id'>) };
      if (!reviewsComplete(liveRoll, liveCouple?.participantUids)) {
        throw new Error('Both participants must save their own reviews before completing this date.');
      }
      tx.update(rollDoc(rollId), { status: 'completed', updatedAt: serverTimestamp() });
      await clearPendingPointer(tx, rollId);
    });
  }, [couple, user]);

  const saveParticipant = useCallback(async (uid: string, displayName: string) => {
    if (!isAdmin(user)) throw new Error('Only an admin can update Date Night participants.');
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(coupleDoc());
      const current = snap.exists() ? (snap.data() as DateNightCoupleDoc) : null;
      const merged = mergeParticipant(current, uid, displayName);
      tx.set(coupleDoc(), {
        participantUids: merged.participantUids,
        displayNames: merged.displayNames,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    });
  }, [user]);

  const pendingRoll = useMemo(() => {
    const pending = pendingRolls(rolls);
    if (settings.pendingRollId) {
      return pending.find((roll) => roll.id === settings.pendingRollId) ?? pending[0] ?? null;
    }
    return pending[0] ?? null;
  }, [rolls, settings.pendingRollId]);
  const pendingRollCount = useMemo(() => pendingRolls(rolls).length, [rolls]);
  const ownReviewSlot = useMemo(
    () => reviewSlotForUid(couple?.participantUids, user?.uid),
    [couple?.participantUids, user?.uid],
  );
  const isParticipant = Boolean(
    user && (isAdmin(user) || (couple?.participantUids ?? []).includes(user.uid)),
  );

  const participantRows = useMemo(() => {
    const uids = couple?.participantUids ?? [];
    const displayMap = couple?.displayNames ?? {};
    return uids.map((uid) => ({ uid, displayName: displayMap[uid] ?? 'Unnamed participant' }));
  }, [couple]);

  const reviewSlotNames = useMemo(() => {
    const first = participantRows[0]?.displayName ?? 'Review A';
    const second = participantRows[1]?.displayName ?? 'Review B';
    return { a: first, b: second };
  }, [participantRows]);

  const value = useMemo<DateNightContextValue>(() => ({
    user,
    authLoading,
    coupleLoaded,
    isAdmin: isAdmin(user),
    isParticipant,
    couple,
    participantRows,
    reviewSlotNames,
    settings,
    dates,
    modifiers,
    rolls,
    pendingRoll,
    pendingRollCount,
    ownReviewSlot,
    signIn,
    signUp,
    signOut: signOutHandler,
    saveItem,
    deleteItem,
    acceptCandidate,
    recordVeto,
    archivePendingRollWithoutReview,
    deleteRoll,
    upsertReview,
    addPhoto,
    markCompleted,
    saveParticipant,
  }), [
    user,
    authLoading,
    coupleLoaded,
    isParticipant,
    couple,
    participantRows,
    reviewSlotNames,
    settings,
    dates,
    modifiers,
    rolls,
    pendingRoll,
    pendingRollCount,
    ownReviewSlot,
    signIn,
    signUp,
    signOutHandler,
    saveItem,
    deleteItem,
    acceptCandidate,
    recordVeto,
    archivePendingRollWithoutReview,
    deleteRoll,
    upsertReview,
    addPhoto,
    markCompleted,
    saveParticipant,
  ]);

  return <DateNightContext.Provider value={value}>{children}</DateNightContext.Provider>;
}

export const useDateNight = () => {
  const ctx = useContext(DateNightContext);
  if (!ctx) throw new Error('useDateNight must be used within DateNightProvider');
  return ctx;
};

export function DateNightAuthGate({ children }: { children: ReactNode }) {
  const { user, authLoading, coupleLoaded, isParticipant, signIn, signUp } = useDateNight();
  const [isLogin, setIsLogin] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastInitial, setLastInitial] = useState('');
  const [authError, setAuthError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError('');
    try {
      if (isLogin) await signIn(authEmail, authPassword);
      else {
        const displayName = `${firstName || 'Jimi'} ${lastInitial}`.trim();
        await signUp(authEmail, authPassword, displayName);
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Authentication failed.');
    }
  };

  if (authLoading) return <div className="container-tight py-20 text-center text-text-2">Checking authentication…</div>;

  if (user && !coupleLoaded) {
    return <div className="container-tight py-20 text-center text-text-2">Checking Date Night membership…</div>;
  }

  if (user && !isParticipant) {
    return (
      <div className="container-tight py-20 text-center space-y-3">
        <h1 className="text-2xl font-semibold">Date Night is limited to invited participants</h1>
        <p className="text-text-2">Ask an admin to add your account before using this tool.</p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthForm
        isLogin={isLogin}
        authEmail={authEmail}
        setAuthEmail={setAuthEmail}
        authPassword={authPassword}
        setAuthPassword={setAuthPassword}
        firstName={firstName}
        setFirstName={setFirstName}
        lastInitial={lastInitial}
        setLastInitial={setLastInitial}
        authError={authError}
        toggleMode={() => setIsLogin((prev) => !prev)}
        onSubmit={handleSubmit}
      />
    );
  }

  return <>{children}</>;
}

export const REVIEW_SLOT_ORDER = REVIEW_SLOTS;
