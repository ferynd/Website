import { describe, expect, it } from 'vitest';
import type { Expense, Payment, Trip, TripParticipant } from '../../pageTypes';
import {
  addTripParticipant,
  appendExpense,
  appendPayment,
  removeById,
  tripFromServer,
  updateExpenseOnTrip,
} from '../tripMutations';

const person = (id: string, userId?: string): TripParticipant => ({
  id,
  name: id,
  isRegistered: Boolean(userId),
  addedBy: 'admin',
  ...(userId ? { userId } : {}),
});

const trip = (overrides: Partial<Trip> = {}): Trip => ({
  id: 'trip-1',
  name: 'Weekend',
  createdBy: 'admin',
  participants: [person('a'), person('b')],
  participantIds: ['a', 'b'],
  expenses: [],
  payments: [],
  ...overrides,
});

const expense = (id: string): Expense => ({
  id,
  description: id,
  totalAmount: 10,
  paidBy: { a: 10 },
  splitType: 'even',
  splitParticipants: ['a', 'b'],
  manualSplit: {},
  category: 'Food',
  createdBy: 'admin',
});

describe('trip collaboration mutations', () => {
  it('appends expenses without dropping a concurrent server row', () => {
    const server = trip({ expenses: [expense('kept')] });
    const next = appendExpense(server, expense('new'));
    expect(next.map((row) => row.id)).toEqual(['kept', 'new']);
    expect(appendExpense({ ...server, expenses: next }, expense('new')).map((row) => row.id)).toEqual(['kept', 'new']);
  });

  it('updates one expense from the server array and rejects a missing row', () => {
    const server = trip({ expenses: [expense('kept'), expense('edit')] });
    const next = updateExpenseOnTrip(server, 'edit', { description: 'changed' });
    expect(next.find((row) => row.id === 'kept')?.description).toBe('kept');
    expect(next.find((row) => row.id === 'edit')?.description).toBe('changed');
    expect(() => updateExpenseOnTrip(server, 'missing', { description: 'x' })).toThrow(/no longer exists/);
  });

  it('does not duplicate a retried payment operation id', () => {
    const payment: Payment = {
      id: 'pay-1',
      payerId: 'a',
      payeeId: 'b',
      amount: 5,
      description: 'settle',
      date: '2026-12-26',
      createdBy: 'admin',
    };
    const once = appendPayment(trip(), payment);
    expect(appendPayment(trip({ payments: once }), payment)).toHaveLength(1);
    expect(removeById(once, 'pay-1')).toEqual([]);
  });

  it('adds a traveler onto the latest participant list', () => {
    const server = trip({ participants: [person('a'), person('b')], participantIds: ['a', 'b'] });
    const added = addTripParticipant(server, person('c', 'uid-c'));
    expect(added.participants.map((row) => row.id)).toEqual(['a', 'b', 'c']);
    expect(added.participantIds).toContain('uid-c');
    expect(addTripParticipant({ ...server, ...added }, person('c', 'uid-c')).participants).toHaveLength(3);
  });

  it('rebuilds a trip from a server snapshot', () => {
    expect(tripFromServer('trip-1', { name: 'Weekend', createdBy: 'admin' } as Omit<Trip, 'id'>).expenses).toEqual([]);
  });
});
