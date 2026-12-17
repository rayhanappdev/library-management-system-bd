/**
 * Central configuration. Every value can be overridden with an
 * environment variable (see .env.example); defaults are safe for
 * local development so the app runs with zero setup.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

function intFromEnv(name, fallback) {
  const value = Number.parseInt(process.env[name], 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export const config = {
  port: intFromEnv('PORT', 3000),
  authSecret: process.env.AUTH_SECRET || 'dev-only-secret-change-me',
  tokenTtlHours: intFromEnv('TOKEN_TTL_HOURS', 12),
  /** Overdue fine charged per day, in Bangladeshi Taka (BDT). */
  finePerDayBdt: intFromEnv('FINE_PER_DAY_BDT', 10),
  /** Default loan period in days. */
  loanDays: intFromEnv('LOAN_DAYS', 14),
  /** Maximum simultaneous loans per member. */
  maxBooksPerMember: intFromEnv('MAX_BOOKS_PER_MEMBER', 3),
  /** JSON database file, created from seed data on first run. */
  dbFile: process.env.DB_FILE || path.join(here, '..', '..', 'data', 'db.json'),
  /** Frontend folder served as static files by the backend. */
  frontendDir: path.join(here, '..', '..', '..', 'frontend'),
};
