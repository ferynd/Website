"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
} from 'react';
import {
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db, tripDoc, tripAuditCol, userDoc } from './db';
import { uniqueLinkedParticipant } from './utils/payer';
import type {
  Trip,
  TripParticipant,
  Expense,
  Payment,
  AuditEntry,
  ExpenseDraft,
  UserProfile,
} from './pageTypes';
import { buildLedger, type Ledger } from './utils/ledger';
import { draftToExpenseFields } from './utils/expenseDraft';
import { expenseSaveOriginal } from './utils/expenseSave';
import { validatePayment } from './utils/payment';
import { paymentPermission } from './utils/settlementView';
import { fromCents } from './utils/money';
import {
  linkParticipantAccount as linkAccount,
  participantIdsFor,
  participantRemovalBlockers,
  participantRemovalMessage,
} from './utils/participants';
import {
  addTripParticipant,
  appendExpense,
  appendPayment,
  removeById,
  renameTripParticipant,
  tripFromServer,
  updateExpenseOnTrip,
} from './utils/tripMutations';

import {
  settingsWriteError,
  tripRevision,
  validateTripSettings,
  type TripSettingsFields,
} from './utils/tripSettings';

interface TripContextValue {
  trip: Trip | null;
  participants: TripParticipant[];
  expenses: Expense[];
  payments: Payment[];
  auditEntries: AuditEntry[];
  /** Cents-exact ledger: allocations, caps, balances, problems, settlements. */
  ledger: Ledger;
  addParticipant: (
    name: string,
    authorUid: string,
    userId?: string
  ) => Promise<void>;
  updateParticipant: (id: string, name: string) => Promise<void>;
  /** Admin only (D3): links an existing traveler to a registered account, keeping its id. */
  linkParticipantAccount: (id: string, uid: string) => Promise<void>;
  deleteParticipant: (id: string) => Promise<void>;
  addExpense: (draft: ExpenseDraft) => Promise<void>;
  updateExpense: (id: string, draft: ExpenseDraft, baseline?: Expense) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addPayment: (
    payerId: string,
    payeeId: string,
    amount: number,
    description: string,
    authorUid: string
  ) => Promise<void>;
  deletePayment: (id: string) => Promise<void>;
  updateTripSettings: (settings: TripSettingsFields, baseline: string, overwriteRevision?: string) => Promise<void>;
}

const TripContext = createContext<TripContextValue | undefined>(undefined);

export const TripProvider = ({
  selectedTripId,
  userProfile,
  children,
}: {
  selectedTripId: string;
  userProfile: UserProfile | null;
  children: React.ReactNode;
}) => {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);

  useEffect(() => {
    setTrip(null);
    setExpenses([]);
    setPayments([]);
    setAuditEntries([]);
    if (!selectedTripId) return;
    const unsub = onSnapshot(tripDoc(selectedTripId), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as Omit<Trip, 'id'>;
        setTrip({ id: snap.id, ...data });
        setExpenses(data.expenses || []);
        setPayments(data.payments || []);
      }
    });
    return () => unsub();
  }, [selectedTripId]);

  useEffect(() => {
    setAuditEntries([]);
    if (!selectedTripId || !userProfile?.isAdmin) return;
    const q = query(tripAuditCol(selectedTripId), orderBy('ts', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setAuditEntries(
        snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<AuditEntry, 'id'>) }))
      );
    });
    return () => unsub();
  }, [selectedTripId, userProfile]);

  const participants = useMemo(
    () => trip?.participants || [],
    [trip]
  );

  const ledger = useMemo(
    () =>
      buildLedger({
        participants,
        expenses,
        payments,
        spendCaps: trip?.spendCaps,
        overageSplit: trip?.overageSplit,
      }),
    [participants, expenses, payments, trip?.spendCaps, trip?.overageSplit]
  );

  const mutateTrip = async (tripId: string, apply: (serverTrip: Trip) => Record<string, unknown>) => {
    const ref = tripDoc(tripId);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error('The trip no longer exists.');
      const serverTrip = tripFromServer(snap.id, snap.data() as Omit<Trip, 'id'>);
      tx.update(ref, { ...apply(serverTrip), updatedAt: serverTimestamp() });
    });
  };

  const addParticipant = async (
    name: string,
    authorUid: string,
    userId?: string
  ) => {
    if (!trip) throw new Error('No trip loaded');
    if (!name.trim()) throw new Error('Participant name is required');

    const newPart: TripParticipant = {
      id: crypto.randomUUID(),
      name: name.trim(),
      isRegistered: !!userId,
      addedBy: authorUid,
      ...(userId && { userId })
    };

    await mutateTrip(trip.id, (serverTrip) => addTripParticipant(serverTrip, newPart));
  };

  const updateParticipant = async (id: string, name: string) => {
    if (!trip) throw new Error('No trip loaded');
    if (!userProfile?.isAdmin) throw new Error('Only an admin can rename travelers.');
    if (!name.trim()) throw new Error('Participant name is required');
    await mutateTrip(trip.id, (serverTrip) => renameTripParticipant(serverTrip, id, name));
  };

  const linkParticipantAccount = async (id: string, uid: string) => {
    if (!trip) throw new Error('No trip loaded');
    if (!userProfile?.isAdmin) throw new Error('Only an admin can link accounts.');

    const account = await getDoc(userDoc(uid));
    if (!account.exists()) throw new Error('Choose an existing registered account.');

    await mutateTrip(trip.id, (serverTrip) => {
      const result = linkAccount(serverTrip.participants, id, uid);
      if (!result.ok) throw new Error(result.message);
      return {
        participants: result.participants,
        participantIds: result.participantIds,
      };
    });
  };

  const deleteParticipant = async (id: string) => {
    if (!userProfile?.isAdmin) throw new Error('Only an admin can remove travelers.');
    if (!trip) throw new Error('No trip loaded');

    const ref = tripDoc(trip.id);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error('The trip no longer exists.');
      const data = snap.data() as Omit<Trip, 'id'>;
      const serverTrip: Trip = {
        id: snap.id,
        ...data,
        participants: data.participants || [],
        expenses: data.expenses || [],
        payments: data.payments || [],
      };
      if (!serverTrip.participants.some((person) => person.id === id)) {
        throw new Error('That traveler is no longer on this trip.');
      }
      const blockers = participantRemovalBlockers(serverTrip, id);
      if (blockers.length) throw new Error(participantRemovalMessage(blockers));

      const updated = serverTrip.participants.filter((person) => person.id !== id);
      const updatedCaps = (serverTrip.spendCaps || []).filter((cap) => cap.participantId !== id);
      const updatedDefaultSplit = { ...(serverTrip.defaultSplit || {}) };
      delete updatedDefaultSplit[id];

      const updatedOverage = { ...serverTrip.overageSplit };
      if (serverTrip.overageSplit?.shares) {
        updatedOverage.shares = { ...serverTrip.overageSplit.shares };
        delete updatedOverage.shares[id];
      }

      // Replace maps so removed shares cannot survive a deep merge. The read
      // and cleanup retry together if the trip changes before this commits.
      tx.update(ref, {
        participants: updated,
        participantIds: participantIdsFor(updated),
        ...(serverTrip.overageSplit && { overageSplit: updatedOverage }),
        spendCaps: updatedCaps,
        defaultSplit: updatedDefaultSplit,
        updatedAt: serverTimestamp(),
      });
    });
  };

  // Shared by add and edit. A blank payer only defaults to the caller when
  // exactly one participant record is linked to their account; matching on
  // addedBy too could credit the wrong person (F-090).
  const addExpense = async (draft: ExpenseDraft) => {
    if (!trip) throw new Error('No trip loaded');
    const expenseId = crypto.randomUUID();

    await mutateTrip(trip.id, (serverTrip) => {
      const { fields, errors } = draftToExpenseFields(draft, {
        travelerIds: serverTrip.participants.map((person) => person.id),
        defaultPayerId: uniqueLinkedParticipant(serverTrip.participants, userProfile?.uid)?.id,
      });
      if (!fields) throw new Error(errors[0].message);
      const expense: Expense = {
        id: expenseId,
        ...fields,
        createdBy: userProfile?.uid || 'unknown',
        createdAt: Timestamp.fromDate(new Date()),
      };
      return { expenses: appendExpense(serverTrip, expense) };
    });
  };

  const updateExpense = async (id: string, draft: ExpenseDraft, baseline?: Expense) => {
    if (!trip) throw new Error('No trip loaded');

    await mutateTrip(trip.id, (serverTrip) => {
      const live = serverTrip.expenses.find((expense) => expense.id === id);
      if (!live) throw new Error('This expense no longer exists.');
      const { fields, errors } = draftToExpenseFields(
        draft,
        {
          travelerIds: serverTrip.participants.map((person) => person.id),
          defaultPayerId: uniqueLinkedParticipant(serverTrip.participants, userProfile?.uid)?.id,
          original: expenseSaveOriginal(live, baseline),
        },
      );
      if (!fields) throw new Error(errors[0].message);
      return { expenses: updateExpenseOnTrip(serverTrip, id, fields) };
    });
  };

  const deleteExpense = async (id: string) => {
    if (!trip) throw new Error('No trip loaded');
    await mutateTrip(trip.id, (serverTrip) => ({ expenses: removeById(serverTrip.expenses, id) }));
  };

  const addPayment = async (
    payerId: string,
    payeeId: string,
    amount: number,
    description: string,
    authorUid: string
  ) => {
    if (!trip) throw new Error('No trip loaded');
    if (authorUid !== userProfile?.uid) throw new Error('The recorder must be the signed-in user.');
    const paymentId = crypto.randomUUID();

    await mutateTrip(trip.id, (serverTrip) => {
      const permission = paymentPermission(userProfile, serverTrip.participants, { payerId, payeeId });
      if (!permission.allowed) throw new Error(permission.reason);
      const { cents, errors } = validatePayment(
        { payerId, payeeId, amount },
        serverTrip.participants.map((person) => person.id),
      );
      if (cents === null) throw new Error(errors[0].message);
      const payment: Payment = {
        id: paymentId,
        payerId,
        payeeId,
        amount: fromCents(cents),
        description,
        date: new Date().toISOString(),
        createdBy: authorUid,
        createdAt: Timestamp.fromDate(new Date()),
      };
      return { payments: appendPayment(serverTrip, payment) };
    });
  };

  const deletePayment = async (id: string) => {
    if (!trip) throw new Error('No trip loaded');
    await mutateTrip(trip.id, (serverTrip) => ({ payments: removeById(serverTrip.payments, id) }));
  };

  const updateTripSettings = async (
    settings: TripSettingsFields,
    baseline: string,
    overwriteRevision?: string,
  ) => {
    if (!trip) throw new Error('No trip loaded');
    if (!userProfile?.isAdmin) throw new Error('Only an admin can save settings.');
    const errors = validateTripSettings(
      settings,
      participants.map((person) => person.id),
    );
    // Invalid settings must fail before starting any transaction read or write.
    if (errors.length) throw new Error(errors.join(' '));

    const ref = tripDoc(trip.id);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error('The trip no longer exists.');
      const data = snap.data() as Omit<Trip, 'id'>;
      const serverTrip: Trip = { id: snap.id, ...data };
      const serverRevision = tripRevision(serverTrip);
      const message = settingsWriteError(
        settings,
        serverTrip.participants.map((person) => person.id),
        baseline,
        serverRevision,
        overwriteRevision,
      );
      if (message) throw new Error(message);

      // One transactional update replaces each map. setDoc merge would retain
      // removed percentages through deep merging.
      tx.update(ref, {
        spendCaps: settings.spendCaps,
        overageSplit: settings.overageSplit,
        defaultSplit: settings.defaultSplit,
        updatedAt: serverTimestamp(),
      });
    });
  };

  const value: TripContextValue = {
    trip,
    participants,
    expenses,
    payments,
    auditEntries,
    ledger,
    addParticipant,
    updateParticipant,
    linkParticipantAccount,
    deleteParticipant,
    addExpense,
    updateExpense,
    deleteExpense,
    addPayment,
    deletePayment,
    updateTripSettings,
  };

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
};

export const useTrip = () => {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrip must be within TripProvider');
  return ctx;
};
