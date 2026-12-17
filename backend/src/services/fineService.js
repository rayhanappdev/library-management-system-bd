/**
 * Overdue fine calculation.
 *
 * Rule: returning on or before the due date costs nothing. Every
 * calendar day after the due date adds `finePerDayBdt` taka.
 */
import { diffCalendarDays } from '../utils/dates.js';

/**
 * @param {{ dueDate: string, returnDate: string|Date, finePerDayBdt: number }} input
 * @returns {{ overdueDays: number, fineBdt: number }}
 */
export function calculateFine({ dueDate, returnDate, finePerDayBdt }) {
  const overdueDays = Math.max(0, diffCalendarDays(dueDate, returnDate));
  return { overdueDays, fineBdt: overdueDays * finePerDayBdt };
}

/** Fine that would be charged if an active loan were returned today. */
export function accruedFine(loan, { finePerDayBdt, today = new Date() }) {
  if (loan.status !== 'active') return { overdueDays: 0, fineBdt: loan.fineBdt || 0 };
  return calculateFine({ dueDate: loan.dueDate, returnDate: today, finePerDayBdt });
}
