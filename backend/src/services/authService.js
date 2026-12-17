/**
 * Auth-lite: username/password login against the seeded users, issuing
 * a signed, expiring token (payload.signature, HMAC-style SHA-256).
 * Stateless — no session table needed. Passwords are stored as SHA-256
 * hashes in the seed; swap in bcrypt + a real user table for production.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { hashPassword } from '../config/seed.js';
import { unauthorized } from '../utils/http.js';

const b64url = (text) => Buffer.from(text).toString('base64url');

function sign(payload, secret) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createToken(user, { secret, ttlHours }) {
  const payload = b64url(
    JSON.stringify({
      sub: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      exp: Date.now() + ttlHours * 60 * 60 * 1000,
    }),
  );
  return `${payload}.${sign(payload, secret)}`;
}

/** Verify a token and return its payload, or throw 401. */
export function verifyToken(token, { secret }) {
  if (typeof token !== 'string' || !token.includes('.')) {
    throw unauthorized('Missing or malformed token');
  }
  const [payload, signature] = token.split('.');
  const expected = sign(payload, secret);
  const a = Buffer.from(signature || '');
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw unauthorized('Invalid token');
  }
  let claims;
  try {
    claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    throw unauthorized('Invalid token');
  }
  if (!claims.exp || claims.exp < Date.now()) {
    throw unauthorized('Token expired, please log in again');
  }
  return claims;
}

/** Check credentials; returns { token, user } or throws 401. */
export function login(store, { username, password }, options) {
  const user = store.data.users.find((u) => u.username === String(username || '').trim());
  if (!user || user.passwordHash !== hashPassword(password || '')) {
    throw unauthorized('Invalid username or password');
  }
  return {
    token: createToken(user, options),
    user: { id: user.id, username: user.username, name: user.name, role: user.role },
  };
}
