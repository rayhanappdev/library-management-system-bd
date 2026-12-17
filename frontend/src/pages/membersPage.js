/** Members page: search, register, edit, delete library members. */
import { renderLayout } from '../components/layout.js';
import { confirmModal, openModal } from '../components/modal.js';
import { toast, toastError } from '../components/toast.js';
import { api } from '../services/api.js';
import { emptyHtml, errorHtml, formValues, loadingHtml, qs } from '../utils/dom.js';
import { escapeHtml, formatBdt, formatDate, initials } from '../utils/format.js';

function memberFormHtml(member = {}) {
  const value = (key) => escapeHtml(member[key] ?? '');
  return `
    <div class="form-grid">
      <div class="field full">
        <label for="f-name">Full name *</label>
        <input class="input" id="f-name" name="name" required value="${value('name')}"
               placeholder="e.g. Arif Rahman" />
      </div>
      <div class="field">
        <label for="f-email">Email *</label>
        <input class="input" id="f-email" name="email" type="email" required value="${value('email')}" />
      </div>
      <div class="field">
        <label for="f-phone">Phone</label>
        <input class="input" id="f-phone" name="phone" value="${value('phone')}"
               placeholder="01XXXXXXXXX" />
      </div>
      <div class="field full">
        <label for="f-address">Address</label>
        <input class="input" id="f-address" name="address" value="${value('address')}"
               placeholder="Mirpur, Dhaka" />
      </div>
      <div class="field">
        <label for="f-active">Membership</label>
        <select class="input" id="f-active" name="active">
          <option value="true" ${member.active !== false ? 'selected' : ''}>Active</option>
          <option value="false" ${member.active === false ? 'selected' : ''}>Inactive</option>
        </select>
      </div>
    </div>`;
}

export async function renderMembersPage() {
  const content = renderLayout({
    title: 'Members',
    subtitle: 'Registered readers and their borrowing summary',
    activeHash: '#/members',
  });
  content.innerHTML = `
    <div class="card">
      <div class="toolbar">
        <input class="input search-input" id="member-search" type="search"
               placeholder="🔍 Search by name, email or phone…" aria-label="Search members" />
        <span class="spacer"></span>
        <button class="btn btn-primary" id="add-member" type="button">＋ Register member</button>
      </div>
      <div id="members-result">${loadingHtml('Loading members…')}</div>
    </div>`;

  const result = qs('#members-result', content);
  let membersById = new Map();
  let searchTimer;

  async function load() {
    result.innerHTML = loadingHtml('Loading members…');
    try {
      const members = await api.members({ search: qs('#member-search', content).value.trim() });
      membersById = new Map(members.map((member) => [member.id, member]));
      if (!members.length) {
        result.innerHTML = emptyHtml(
          'No members found',
          'Try a different search, or register a new member.',
        );
        return;
      }
      result.innerHTML = `
        <div class="table-wrap"><table>
          <thead>
            <tr><th>Member</th><th>Contact</th><th>Joined</th><th>On loan</th><th>Fines paid</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            ${members
              .map(
                (member) => `
              <tr>
                <td>
                  <div class="user-chip">
                    <div class="avatar" aria-hidden="true">${escapeHtml(initials(member.name))}</div>
                    <div>
                      <span class="cell-title">${escapeHtml(member.name)}</span><br />
                      <span class="cell-sub">${escapeHtml(member.address || '—')}</span>
                    </div>
                  </div>
                </td>
                <td>${escapeHtml(member.email)}<br /><span class="cell-sub">${escapeHtml(member.phone || '—')}</span></td>
                <td>${formatDate(member.joinedAt)}</td>
                <td>${member.activeLoans} active · ${member.totalLoans} total</td>
                <td>${formatBdt(member.totalFinesBdt)}</td>
                <td>${
                  member.active
                    ? '<span class="badge green">Active</span>'
                    : '<span class="badge red">Inactive</span>'
                }</td>
                <td style="white-space:nowrap">
                  <button class="btn btn-ghost btn-sm" data-edit="${member.id}" type="button">✏️ Edit</button>
                  <button class="btn btn-ghost btn-sm" data-delete="${member.id}" type="button">🗑️</button>
                </td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table></div>`;
      result.querySelectorAll('[data-edit]').forEach((button) =>
        button.addEventListener('click', () => editMember(membersById.get(button.dataset.edit))),
      );
      result.querySelectorAll('[data-delete]').forEach((button) =>
        button.addEventListener('click', () => deleteMember(membersById.get(button.dataset.delete))),
      );
    } catch (error) {
      result.innerHTML = errorHtml(escapeHtml(error.message));
      qs('[data-action="retry"]', result)?.addEventListener('click', load);
    }
  }

  async function editMember(member) {
    const isNew = !member;
    const saved = await openModal({
      title: isNew ? 'Register a new member' : `Edit ${member.name}`,
      bodyHtml: memberFormHtml(member),
      submitLabel: isNew ? 'Register' : 'Save changes',
      onSubmit: async (form) => {
        const values = formValues(form);
        const payload = { ...values, active: values.active === 'true' };
        if (isNew) await api.createMember(payload);
        else await api.updateMember(member.id, payload);
      },
    });
    if (saved) {
      toast(isNew ? 'Member registered.' : 'Member updated.');
      load();
    }
  }

  async function deleteMember(member) {
    const confirmed = await confirmModal({
      title: 'Delete member?',
      message: `${member.name} will be removed from the register. Members with active loans cannot be deleted.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;
    try {
      await api.deleteMember(member.id);
      toast('Member deleted.');
      load();
    } catch (error) {
      toastError(error);
    }
  }

  qs('#add-member', content).addEventListener('click', () => editMember(null));
  qs('#member-search', content).addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(load, 300);
  });
  load();
}
