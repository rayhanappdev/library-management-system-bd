/** Circulation endpoints: issue, return, list loans. */
import { issueBook, presentLoan, returnBook } from '../services/libraryService.js';
import { requireString } from '../utils/validation.js';

export function listLoans({ store, config, query }) {
  const status = query.get('status') || ''; // "active" | "returned" | ""
  let loans = [...store.data.loans].sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
  if (status) loans = loans.filter((loan) => loan.status === status);
  return {
    status: 200,
    data: loans.map((loan) => presentLoan(store, loan, { finePerDayBdt: config.finePerDayBdt })),
  };
}

export function issueLoan({ store, config, body }) {
  const loan = issueBook(
    store,
    {
      bookId: requireString(body, 'bookId'),
      memberId: requireString(body, 'memberId'),
      loanDays: body.loanDays === undefined ? config.loanDays : Number(body.loanDays),
    },
    { maxBooksPerMember: config.maxBooksPerMember },
  );
  return {
    status: 201,
    data: presentLoan(store, loan, { finePerDayBdt: config.finePerDayBdt }),
  };
}

export function returnLoan({ store, config, params }) {
  const { loan, overdueDays, fineBdt } = returnBook(store, params.id, {
    finePerDayBdt: config.finePerDayBdt,
  });
  return {
    status: 200,
    data: {
      ...presentLoan(store, loan, { finePerDayBdt: config.finePerDayBdt }),
      overdueDays,
      fineBdt,
    },
  };
}
