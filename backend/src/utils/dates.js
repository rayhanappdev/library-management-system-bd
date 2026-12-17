/** Date helpers. All dates are handled in UTC to keep fine math stable. */

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Return a new Date `days` after `date` (negative values go backwards). */
export function addDays(date, days) {
  return new Date(new Date(date).getTime() + days * DAY_MS);
}

/** ISO date string (YYYY-MM-DD) for a Date or date-like value. */
export function toIsoDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}

/**
 * Whole calendar days from `from` to `to`, ignoring time of day.
 * Returns a negative number when `to` is before `from`.
 */
export function diffCalendarDays(from, to) {
  const start = Date.parse(`${toIsoDate(from)}T00:00:00Z`);
  const end = Date.parse(`${toIsoDate(to)}T00:00:00Z`);
  return Math.round((end - start) / DAY_MS);
}
