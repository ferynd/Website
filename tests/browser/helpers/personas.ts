import { ADMIN_EMAIL } from '../../../app/tools/trip-cost/firebaseConfig';

export const TEST_PASSWORD = 'Example-Pass-1!';

export const PERSONAS = {
  owner: { email: 'owner@example.com', password: TEST_PASSWORD, emailVerified: true, displayName: 'Owner Example' },
  member: { email: 'member@example.com', password: TEST_PASSWORD, emailVerified: true, displayName: 'Member Example' },
  outsider: { email: 'outsider@example.com', password: TEST_PASSWORD, emailVerified: true, displayName: 'Outsider Example' },
  unverified: { email: 'unverified@example.com', password: TEST_PASSWORD, emailVerified: false, displayName: 'Unverified Example' },
  admin: { email: ADMIN_EMAIL, password: TEST_PASSWORD, emailVerified: true, displayName: 'Admin Example' },
} as const;

export type PersonaName = keyof typeof PERSONAS;
