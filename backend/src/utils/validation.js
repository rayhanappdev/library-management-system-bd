/** Input validation helpers used by the models. */
import { badRequest } from './http.js';

/** Require a non-empty string field; returns the trimmed value. */
export function requireString(body, field, { maxLength = 200 } = {}) {
  const value = body?.[field];
  if (typeof value !== 'string' || value.trim() === '') {
    throw badRequest(`"${field}" is required`);
  }
  if (value.trim().length > maxLength) {
    throw badRequest(`"${field}" must be at most ${maxLength} characters`);
  }
  return value.trim();
}

/** Optional string field with a default. */
export function optionalString(body, field, fallback = '') {
  const value = body?.[field];
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : fallback;
}

/** Require an integer within [min, max]. */
export function requireInt(body, field, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const value = Number(body?.[field]);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw badRequest(`"${field}" must be an integer between ${min} and ${max}`);
  }
  return value;
}

/** Simple, permissive email check (good enough for a library register). */
export function requireEmail(body, field = 'email') {
  const value = requireString(body, field);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw badRequest(`"${field}" must be a valid email address`);
  }
  return value.toLowerCase();
}
