import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { accruedFine, calculateFine } from '../src/services/fineService.js';

describe('calculateFine', () => {
  it('charges nothing when returned before the due date', () => {
    assert.deepEqual(
      calculateFine({ dueDate: '2026-12-20', returnDate: '2026-12-18', finePerDayBdt: 10 }),
      { overdueDays: 0, fineBdt: 0 },
    );
  });

  it('charges nothing when returned exactly on the due date', () => {
    assert.deepEqual(
      calculateFine({ dueDate: '2026-12-20', returnDate: '2026-12-20', finePerDayBdt: 10 }),
      { overdueDays: 0, fineBdt: 0 },
    );
  });

  it('charges per calendar day overdue in BDT', () => {
    assert.deepEqual(
      calculateFine({ dueDate: '2026-12-20', returnDate: '2026-12-25', finePerDayBdt: 10 }),
      { overdueDays: 5, fineBdt: 50 },
    );
  });

  it('respects a custom daily rate and ignores time of day', () => {
    assert.deepEqual(
      calculateFine({
        dueDate: '2026-12-20',
        returnDate: new Date('2026-12-23T23:59:00Z'),
        finePerDayBdt: 25,
      }),
      { overdueDays: 3, fineBdt: 75 },
    );
  });
});

describe('accruedFine', () => {
  it('accrues on active overdue loans', () => {
    const loan = { status: 'active', dueDate: '2026-12-10', fineBdt: 0 };
    assert.deepEqual(
      accruedFine(loan, { finePerDayBdt: 10, today: new Date('2026-12-14T09:00:00Z') }),
      { overdueDays: 4, fineBdt: 40 },
    );
  });

  it('returns the settled fine for returned loans', () => {
    const loan = { status: 'returned', dueDate: '2026-12-10', fineBdt: 30 };
    assert.deepEqual(accruedFine(loan, { finePerDayBdt: 10 }), { overdueDays: 0, fineBdt: 30 });
  });
});
