import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { createStore } from '../src/models/store.js';
import { issueBook, returnBook } from '../src/services/libraryService.js';

const TODAY = new Date('2026-12-17T10:00:00Z');

function freshStore() {
  return createStore({
    filePath: null,
    seed: {
      users: [],
      books: [
        { id: 'b1', title: 'পথের পাঁচালী', author: 'বিভূতিভূষণ', copies: 1 },
        { id: 'b2', title: 'Clean Code', author: 'Robert C. Martin', copies: 2 },
      ],
      members: [
        { id: 'm1', name: 'Arif Rahman', email: 'arif@example.com', active: true },
        { id: 'm2', name: 'Fatema Begum', email: 'fatema@example.com', active: false },
      ],
      loans: [],
    },
  });
}

describe('issueBook', () => {
  let store;
  beforeEach(() => {
    store = freshStore();
  });

  it('issues an available book with a due date 14 days out', () => {
    const loan = issueBook(
      store,
      { bookId: 'b1', memberId: 'm1', loanDays: 14 },
      { maxBooksPerMember: 3, today: TODAY },
    );
    assert.equal(loan.status, 'active');
    assert.equal(loan.issuedAt, '2026-12-17');
    assert.equal(loan.dueDate, '2026-12-31');
  });

  it('rejects issuing when no copies are available', () => {
    issueBook(store, { bookId: 'b1', memberId: 'm1' }, { maxBooksPerMember: 3, today: TODAY });
    store.data.members.push({ id: 'm3', name: 'Tanvir', email: 't@example.com', active: true });
    assert.throws(
      () => issueBook(store, { bookId: 'b1', memberId: 'm3' }, { maxBooksPerMember: 3, today: TODAY }),
      /No copies/,
    );
  });

  it('rejects inactive members and unknown ids', () => {
    assert.throws(
      () => issueBook(store, { bookId: 'b1', memberId: 'm2' }, { maxBooksPerMember: 3, today: TODAY }),
      /inactive/,
    );
    assert.throws(
      () => issueBook(store, { bookId: 'nope', memberId: 'm1' }, { maxBooksPerMember: 3, today: TODAY }),
      /Book not found/,
    );
  });

  it('enforces the per-member loan limit and duplicate rule', () => {
    issueBook(store, { bookId: 'b2', memberId: 'm1' }, { maxBooksPerMember: 1, today: TODAY });
    assert.throws(
      () => issueBook(store, { bookId: 'b1', memberId: 'm1' }, { maxBooksPerMember: 1, today: TODAY }),
      /limit/,
    );
    assert.throws(
      () => issueBook(store, { bookId: 'b2', memberId: 'm1' }, { maxBooksPerMember: 3, today: TODAY }),
      /already has this book/,
    );
  });
});

describe('returnBook', () => {
  it('returns on time with no fine and frees the copy', () => {
    const store = freshStore();
    const loan = issueBook(
      store,
      { bookId: 'b1', memberId: 'm1', loanDays: 14 },
      { maxBooksPerMember: 3, today: TODAY },
    );
    const result = returnBook(store, loan.id, {
      finePerDayBdt: 10,
      today: new Date('2026-12-30T10:00:00Z'),
    });
    assert.equal(result.fineBdt, 0);
    assert.equal(result.loan.status, 'returned');
    // The freed copy can be issued again.
    const again = issueBook(
      store,
      { bookId: 'b1', memberId: 'm1' },
      { maxBooksPerMember: 3, today: TODAY },
    );
    assert.equal(again.status, 'active');
  });

  it('charges the overdue fine on a late return', () => {
    const store = freshStore();
    const loan = issueBook(
      store,
      { bookId: 'b1', memberId: 'm1', loanDays: 14 },
      { maxBooksPerMember: 3, today: TODAY },
    );
    // Due 2026-12-31, returned 2027-01-04 → 4 days × 10 BDT.
    const result = returnBook(store, loan.id, {
      finePerDayBdt: 10,
      today: new Date('2027-01-04T10:00:00Z'),
    });
    assert.equal(result.overdueDays, 4);
    assert.equal(result.fineBdt, 40);
    assert.equal(result.loan.fineBdt, 40);
  });

  it('rejects double returns and unknown loans', () => {
    const store = freshStore();
    const loan = issueBook(
      store,
      { bookId: 'b1', memberId: 'm1' },
      { maxBooksPerMember: 3, today: TODAY },
    );
    returnBook(store, loan.id, { finePerDayBdt: 10, today: TODAY });
    assert.throws(() => returnBook(store, loan.id, { finePerDayBdt: 10 }), /already been returned/);
    assert.throws(() => returnBook(store, 'nope', { finePerDayBdt: 10 }), /Loan not found/);
  });
});
