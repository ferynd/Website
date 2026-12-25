import { PERSONAS } from '../../tests/browser/helpers/personas.ts';

const AUTH = 'http://127.0.0.1:9099';
const FIRESTORE = 'http://127.0.0.1:8081';
const PROJECT = 'demo-website-browser-test';
const KEY = 'fake-api-key';

async function jsonFetch(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body?.error?.message || `${response.status} ${url}`;
    throw new Error(message);
  }
  return body;
}

async function upsertAuthUser(persona) {
  try {
    return await jsonFetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: persona.email, password: persona.password, returnSecureToken: true }),
    });
  } catch (error) {
    if (!String(error.message).includes('EMAIL_EXISTS')) throw error;
    return jsonFetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: persona.email, password: persona.password, returnSecureToken: true }),
    });
  }
}

async function setVerified(localId, emailVerified) {
  if (!emailVerified) return;
  // The Auth emulator ignores emailVerified on the client accounts:update
  // endpoint. The admin emulator API with Bearer owner persists the flag,
  // which Firestore rules require for isAdmin().
  await jsonFetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer owner' },
    body: JSON.stringify({ localId, emailVerified: true }),
  });
}

async function seedTripCostProfile(uid, persona) {
  const isAdmin = persona.email === PERSONAS.admin.email;
  const fields = {
    uid: { stringValue: uid },
    email: { stringValue: persona.email },
    displayName: { stringValue: persona.displayName },
    firstName: { stringValue: persona.displayName.split(' ')[0] },
    lastInitial: { stringValue: 'E' },
    isAdmin: { booleanValue: isAdmin },
  };
  const url = `${FIRESTORE}/v1/projects/${PROJECT}/databases/(default)/documents/artifacts/trip-cost/users/${uid}`;
  const response = await fetch(url, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', authorization: 'Bearer owner' },
    body: JSON.stringify({ fields }),
  });
  if (!response.ok) throw new Error(`profile seed failed for ${persona.email}: ${response.status}`);
}

const seeded = {};
for (const [name, persona] of Object.entries(PERSONAS)) {
  const authUser = await upsertAuthUser(persona);
  await setVerified(authUser.localId, persona.emailVerified);
  await seedTripCostProfile(authUser.localId, persona);
  seeded[name] = { uid: authUser.localId, email: persona.email, emailVerified: persona.emailVerified };
}
console.log(`SEEDED_PERSONAS ${Object.keys(seeded).join(',')}`);
