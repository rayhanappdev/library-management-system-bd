/** Dashboard statistics: totals, overdue list, category + weekly charts. */
import { presentLoan } from '../services/libraryService.js';
import { addDays, diffCalendarDays, toIsoDate } from '../utils/dates.js';

export function dashboardStats({ store, config }) {
  const { books, members, loans } = store.data;
  const today = new Date();
  const active = loans.filter((loan) => loan.status === 'active');
  const overdue = active.filter((loan) => diffCalendarDays(loan.dueDate, today) > 0);

  // Books per category, for the dashboard bar chart.
  const categoryCounts = {};
  for (const book of books) {
    categoryCounts[book.category] = (categoryCounts[book.category] || 0) + book.copies;
  }

  // Issues per day for the last 7 days (oldest → today).
  const issuesByDay = Array.from({ length: 7 }, (_, i) => {
    const date = toIsoDate(addDays(today, i - 6));
    return { date, count: loans.filter((loan) => loan.issuedAt === date).length };
  });

  return {
    status: 200,
    data: {
      totals: {
        titles: books.length,
        copies: books.reduce((sum, book) => sum + book.copies, 0),
        members: members.length,
        activeLoans: active.length,
        overdueLoans: overdue.length,
        finesCollectedBdt: loans
          .filter((loan) => loan.status === 'returned')
          .reduce((sum, loan) => sum + (loan.fineBdt || 0), 0),
        finePerDayBdt: config.finePerDayBdt,
        loanDays: config.loanDays,
      },
      categoryCounts,
      issuesByDay,
      overdueLoans: overdue.map((loan) =>
        presentLoan(store, loan, { finePerDayBdt: config.finePerDayBdt }),
      ),
      recentLoans: [...loans]
        .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))
        .slice(0, 5)
        .map((loan) => presentLoan(store, loan, { finePerDayBdt: config.finePerDayBdt })),
    },
  };
}
