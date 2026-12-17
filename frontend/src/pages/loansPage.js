/**
 * Issue / Return page: issue a book (member + available title + loan
 * period), return active loans with live overdue-fine preview, and
 * browse the full loan history.
 */
import { renderLayout } from '../components/layout.js';
import { confirmModal } from '../components/modal.js';
import { toast, toastError } from '../components/toast.js';
import { api } from '../services/api.js';
import { emptyHtml, errorHtml, formValues, loadingHtml, qs } from '../utils/dom.js';
import { escapeHtml, formatBdt, formatDate } from '../utils/format.js';

function loanTable(loans, { withReturnButton }) {
  return `
    <div class="table-wrap"><table>
      <thead>
        <tr><th>Book</th><th>Member</th><th>Issued</th><th>Due</th><th>Status / fine</th>${withReturnButton ? '<th></th>' : ''}</tr>
      </thead>
      <tbody>
        ${loans
          .map((loan) => {
            const overdue = loan.status === 'active' && loan.overdueDays > 0;
            const status = overdue
              ? `<span class="badge red">Overdue ${loan.overdueDays}d · ${formatBdt(loan.accruedFineBdt)}</span>`
              : loan.status === 'active'
                ? '<span class="badge green">On loan</span>'
                : `<span class="badge">Returned ${formatDate(loan.returnedAt)}${loan.fineBdt ? ` · fine ${formatBdt(loan.fineBdt)}` : ''}</span>`;
            return `
              <tr>
                <td><span class="cell-title">${escapeHtml(loan.bookTitle)}</span></td>
                <td>${escapeHtml(loan.memberName)}</td>
                <td>${formatDate(loan.issuedAt)}</td>
                <td>${formatDate(loan.dueDate)}</td>
                <td>${status}</td>
                ${
                  withReturnButton
                    ? `<td><button class="btn btn-primary btn-sm" data-return="${loan.id}" type="button">↩ Return</button></td>`
                    : ''
                }
              </tr>`;
          })
          .join('')}
      </tbody>
    </table></div>`;
}

export async function renderLoansPage() {
  const content = renderLayout({
    title: 'Issue / Return',
    subtitle: 'Circulation desk — issue books, take returns, collect fines',
    activeHash: '#/loans',
  });
  content.innerHTML = loadingHtml('Loading circulation desk…');

  async function load() {
    try {
      const [books, members, activeLoans, allLoans] = await Promise.all([
        api.books({ availability: 'available' }),
        api.members(),
        api.loans({ status: 'active' }),
        api.loans(),
      ]);
      const activeMembers = members.filter((member) => member.active);
      const returned = allLoans.filter((loan) => loan.status === 'returned');
      const loansById = new Map(activeLoans.map((loan) => [loan.id, loan]));

      content.innerHTML = `
        <section class="card">
          <div class="card-header"><h3>📤 Issue a book</h3></div>
          <form id="issue-form">
            <div class="form-error" hidden></div>
            <div class="form-grid">
              <div class="field">
                <label for="issue-member">Member *</label>
                <select class="input" id="issue-member" name="memberId" required>
                  <option value="">Select a member…</option>
                  ${activeMembers
                    .map(
                      (member) =>
                        `<option value="${member.id}">${escapeHtml(member.name)} (${member.activeLoans} on loan)</option>`,
                    )
                    .join('')}
                </select>
              </div>
              <div class="field">
                <label for="issue-book">Book (available copies) *</label>
                <select class="input" id="issue-book" name="bookId" required>
                  <option value="">Select a book…</option>
                  ${books
                    .map(
                      (book) =>
                        `<option value="${book.id}">${escapeHtml(book.title)} — ${book.availableCopies} available</option>`,
                    )
                    .join('')}
                </select>
              </div>
              <div class="field">
                <label for="issue-days">Loan period (days)</label>
                <input class="input" id="issue-days" name="loanDays" type="number"
                       min="1" max="90" value="14" />
                <span class="hint">Overdue fine applies per day after the due date.</span>
              </div>
              <div class="field" style="justify-content:flex-end">
                <button class="btn btn-primary" type="submit">Issue book</button>
              </div>
            </div>
          </form>
        </section>

        <section class="card">
          <div class="card-header"><h3>📥 Active loans (${activeLoans.length})</h3></div>
          ${
            activeLoans.length
              ? loanTable(activeLoans, { withReturnButton: true })
              : emptyHtml('Nothing on loan', 'Issue a book above and it will appear here.')
          }
        </section>

        <section class="card">
          <div class="card-header"><h3>🗂️ Return history (${returned.length})</h3></div>
          ${
            returned.length
              ? loanTable(returned, { withReturnButton: false })
              : emptyHtml('No returns yet', 'Returned books and their fines will be listed here.')
          }
        </section>`;

      const form = qs('#issue-form', content);
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const errorBox = qs('.form-error', form);
        const button = qs('[type="submit"]', form);
        button.disabled = true;
        errorBox.hidden = true;
        try {
          const { bookId, memberId, loanDays } = formValues(form);
          const loan = await api.issueBook(bookId, memberId, Number(loanDays) || 14);
          toast(`Issued “${loan.bookTitle}” to ${loan.memberName} — due ${formatDate(loan.dueDate)}.`);
          load();
        } catch (error) {
          errorBox.textContent = error.message;
          errorBox.hidden = false;
          button.disabled = false;
        }
      });

      content.querySelectorAll('[data-return]').forEach((button) =>
        button.addEventListener('click', async () => {
          const loan = loansById.get(button.dataset.return);
          const fineNote =
            loan.overdueDays > 0
              ? ` It is ${loan.overdueDays} day(s) overdue — collect a fine of ${formatBdt(loan.accruedFineBdt)}.`
              : ' No fine is due.';
          const confirmed = await confirmModal({
            title: 'Confirm return',
            message: `Return “${loan.bookTitle}” from ${loan.memberName}?${fineNote}`,
            confirmLabel: 'Confirm return',
          });
          if (!confirmed) return;
          try {
            const result = await api.returnBook(loan.id);
            toast(
              result.fineBdt > 0
                ? `Returned. Fine collected: ${formatBdt(result.fineBdt)} (${result.overdueDays} days overdue).`
                : 'Returned on time — no fine.',
            );
            load();
          } catch (error) {
            toastError(error);
          }
        }),
      );
    } catch (error) {
      content.innerHTML = errorHtml(escapeHtml(error.message));
      qs('[data-action="retry"]', content)?.addEventListener('click', load);
    }
  }

  load();
}
