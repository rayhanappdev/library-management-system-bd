/**
 * Core circulation logic: issuing and returning books.
 *
 * Rules enforced here (controllers stay thin):
 *  - the book and member must exist, the member must be active;
 *  - a copy must actually be available (copies − active loans > 0);
 *  - a member may hold at most `maxBooksPerMember` active loans;
 *  - a member cannot borrow the same book twice at the same time;
 *  - returning stamps the return date and charges the overdue fine.
 */
import { copiesOnLoan } from '../models/book.js';
import { calculateFine } from './fineService.js';
import { addDays, diffCalendarDays, toIsoDate } from '../utils/dates.js';
import { badRequest, conflict, notFound } from '../utils/http.js';

export function activeLoansOfMember(loans, memberId) {
  return loans.filter((loan) => loan.memberId === memberId && loan.status === 'active');
}

export function issueBook(store, { bookId, memberId, loanDays }, { maxBooksPerMember, today = new Date() } = {}) {
  const book = store.find('books', bookId);
  if (!book) throw notFound('Book not found');
  const member = store.find('members', memberId);
  if (!member) throw notFound('Member not found');
  if (!member.active) throw conflict('This member account is inactive');

  const { loans } = store.data;
  if (copiesOnLoan(loans, book.id) >= book.copies) {
    throw conflict(`No copies of "${book.title}" are available right now`);
  }
  const mine = activeLoansOfMember(loans, member.id);
  if (mine.length >= maxBooksPerMember) {
    throw conflict(`Member already has ${mine.length} books (limit ${maxBooksPerMember})`);
  }
  if (mine.some((loan) => loan.bookId === book.id)) {
    throw conflict('Member already has this book on loan');
  }
  const days = Number.isInteger(loanDays) && loanDays > 0 ? loanDays : 14;

  const loan = {
    id: store.nextId('loan'),
    bookId: book.id,
    memberId: member.id,
    issuedAt: toIsoDate(today),
    dueDate: toIsoDate(addDays(today, days)),
    returnedAt: null,
    fineBdt: 0,
    status: 'active',
  };
  return store.insert('loans', loan);
}

export function returnBook(store, loanId, { finePerDayBdt, today = new Date() } = {}) {
  const loan = store.find('loans', loanId);
  if (!loan) throw notFound('Loan not found');
  if (loan.status !== 'active') throw conflict('This book has already been returned');

  const { overdueDays, fineBdt } = calculateFine({
    dueDate: loan.dueDate,
    returnDate: today,
    finePerDayBdt,
  });
  loan.returnedAt = toIsoDate(today);
  loan.fineBdt = fineBdt;
  loan.status = 'returned';
  store.save();
  return { loan, overdueDays, fineBdt };
}

/** Loan decorated with book/member names and live overdue/fine info. */
export function presentLoan(store, loan, { finePerDayBdt, today = new Date() } = {}) {
  const book = store.find('books', loan.bookId);
  const member = store.find('members', loan.memberId);
  const overdueDays =
    loan.status === 'active' ? Math.max(0, diffCalendarDays(loan.dueDate, today)) : 0;
  return {
    ...loan,
    bookTitle: book ? book.title : '(deleted book)',
    memberName: member ? member.name : '(deleted member)',
    overdueDays,
    accruedFineBdt:
      loan.status === 'active' ? overdueDays * finePerDayBdt : loan.fineBdt || 0,
  };
}

/** Guard used before deleting a book/member that is tied to active loans. */
export function assertNoActiveLoans(store, field, id, label) {
  const active = store.data.loans.some((loan) => loan[field] === id && loan.status === 'active');
  if (active) {
    throw badRequest(`Cannot delete this ${label} while it has active loans`);
  }
}
