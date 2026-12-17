/** Dashboard: stat cards, charts, overdue + recent loan tables. */
import { barChartHtml, statCardHtml } from '../components/chart.js';
import { renderLayout } from '../components/layout.js';
import { api } from '../services/api.js';
import { emptyHtml, errorHtml, loadingHtml, qs } from '../utils/dom.js';
import { escapeHtml, formatBdt, formatDate } from '../utils/format.js';

function loanRows(loans, { showFine }) {
  return loans
    .map(
      (loan) => `
        <tr>
          <td><span class="cell-title">${escapeHtml(loan.bookTitle)}</span></td>
          <td>${escapeHtml(loan.memberName)}</td>
          <td>${formatDate(loan.dueDate)}</td>
          <td>${
            showFine
              ? `<span class="badge red">${loan.overdueDays} days · ${formatBdt(loan.accruedFineBdt)}</span>`
              : `<span class="badge ${loan.status === 'active' ? 'green' : ''}">${loan.status}</span>`
          }</td>
        </tr>`,
    )
    .join('');
}

export async function renderDashboardPage() {
  const content = renderLayout({
    title: 'Dashboard',
    subtitle: 'Your library at a glance',
    activeHash: '#/dashboard',
  });
  content.innerHTML = loadingHtml('Loading dashboard…');
  try {
    const stats = await api.dashboard();
    const { totals } = stats;
    const categorySeries = Object.entries(stats.categoryCounts).map(([label, value]) => ({
      label,
      value,
    }));
    const issueSeries = stats.issuesByDay.map((day) => ({
      label: formatDate(day.date).slice(0, 6),
      value: day.count,
    }));

    content.innerHTML = `
      <section class="stat-grid">
        ${statCardHtml({ icon: '📚', value: totals.titles, label: `Book titles (${totals.copies} copies)` })}
        ${statCardHtml({ icon: '👥', value: totals.members, label: 'Registered members' })}
        ${statCardHtml({ icon: '🔄', value: totals.activeLoans, label: 'Books currently issued', tone: 'amber' })}
        ${statCardHtml({ icon: '⏰', value: totals.overdueLoans, label: 'Overdue loans', tone: 'red' })}
        ${statCardHtml({ icon: '💰', value: formatBdt(totals.finesCollectedBdt), label: `Fines collected (${formatBdt(totals.finePerDayBdt)}/day)` })}
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-header"><h3>📈 Issues — last 7 days</h3></div>
          ${barChartHtml(issueSeries)}
        </div>
        <div class="card">
          <div class="card-header"><h3>🗂️ Copies by category</h3></div>
          ${barChartHtml(categorySeries, { amber: true })}
        </div>
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3>⏰ Overdue books</h3>
            <a class="btn btn-ghost btn-sm" href="#/loans">Manage returns</a>
          </div>
          ${
            stats.overdueLoans.length
              ? `<div class="table-wrap"><table>
                   <thead><tr><th>Book</th><th>Member</th><th>Due</th><th>Fine so far</th></tr></thead>
                   <tbody>${loanRows(stats.overdueLoans, { showFine: true })}</tbody>
                 </table></div>`
              : emptyHtml('No overdue books 🎉', 'Every issued book is still within its loan period.')
          }
        </div>
        <div class="card">
          <div class="card-header"><h3>🕘 Recent activity</h3></div>
          ${
            stats.recentLoans.length
              ? `<div class="table-wrap"><table>
                   <thead><tr><th>Book</th><th>Member</th><th>Due</th><th>Status</th></tr></thead>
                   <tbody>${loanRows(stats.recentLoans, { showFine: false })}</tbody>
                 </table></div>`
              : emptyHtml('No loans yet', 'Issue your first book from the Issue / Return page.')
          }
        </div>
      </section>`;
  } catch (error) {
    content.innerHTML = errorHtml(escapeHtml(error.message));
    qs('[data-action="retry"]', content)?.addEventListener('click', renderDashboardPage);
  }
}
