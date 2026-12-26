import type { Expense, Payment, Trip, TripParticipant } from '../pageTypes';
import { participantForAccount, participantIdsFor } from './participants';

export function tripFromServer(id: string, data: Omit<Trip, 'id'> | undefined): Trip {
  if (!data) throw new Error('The trip no longer exists.');
  return {
    id,
    ...data,
    participants: data.participants || [],
    participantIds: data.participantIds || [],
    expenses: data.expenses || [],
    payments: data.payments || [],
  };
}

export function appendUniqueById<T extends { id: string }>(rows: T[], next: T): T[] {
  if (rows.some((row) => row.id === next.id)) return rows;
  return [...rows, next];
}

export function replaceById<T extends { id: string }>(rows: T[], id: string, patch: Partial<T>): T[] {
  if (!rows.some((row) => row.id === id)) throw new Error('This record no longer exists.');
  return rows.map((row) => (row.id === id ? { ...row, ...patch } : row));
}

export function removeById<T extends { id: string }>(rows: T[], id: string): T[] {
  return rows.filter((row) => row.id !== id);
}

export function addTripParticipant(
  trip: Trip,
  participant: TripParticipant,
): { participants: TripParticipant[]; participantIds: string[] } {
  if (trip.participants.some((person) => person.id === participant.id)) {
    return {
      participants: trip.participants,
      participantIds: participantIdsFor(trip.participants),
    };
  }
  if (participant.userId && participantForAccount(trip.participants, participant.userId)) {
    throw new Error('That account is already a traveler on this trip.');
  }
  const participants = [...trip.participants, participant];
  return { participants, participantIds: participantIdsFor(participants) };
}

export function renameTripParticipant(
  trip: Trip,
  id: string,
  name: string,
): { participants: TripParticipant[]; participantIds: string[] } {
  if (!trip.participants.some((person) => person.id === id)) {
    throw new Error('That traveler is no longer on this trip.');
  }
  const participants = trip.participants.map((person) =>
    person.id === id ? { ...person, name: name.trim() } : person,
  );
  return { participants, participantIds: participantIdsFor(participants) };
}

export function appendExpense(trip: Trip, expense: Expense): Expense[] {
  return appendUniqueById(trip.expenses, expense);
}

export function updateExpenseOnTrip(trip: Trip, id: string, fields: Partial<Expense>): Expense[] {
  return replaceById(trip.expenses, id, fields);
}

export function appendPayment(trip: Trip, payment: Payment): Payment[] {
  return appendUniqueById(trip.payments, payment);
}
