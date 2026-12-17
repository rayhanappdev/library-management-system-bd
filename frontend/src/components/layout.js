/** App shell: sidebar navigation, topbar, theme toggle, logout. */
import { session } from '../services/api.js';
import { escapeHtml, initials } from '../utils/format.js';

const NAV_ITEMS = [
  { hash: '#/dashboard', icon: '🏠', label: 'Dashboard' },
  { hash: '#/books', icon: '📚', label: 'Books' },
  { hash: '#/members', icon: '👥', label: 'Members' },
  { hash: '#/loans', icon: '🔄', label: 'Issue / Return' },
];

const THEME_KEY = 'lms-theme';

export function applyStoredTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = stored || (prefersDark ? 'dark' : 'light');
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
  const button = document.getElementById('theme-toggle');
  if (button) button.textContent = next === 'dark' ? '☀️ Light' : '🌙 Dark';
}

/**
 * Render the shell into #app and return the content element pages
 * render into. `activeHash` highlights the current nav item.
 */
export function renderLayout({ title, subtitle, activeHash }) {
  const user = session.user || { name: 'Librarian', role: 'admin' };
  const isDark = document.documentElement.dataset.theme === 'dark';
  document.getElementById('app').innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true">📚</div>
          <div>
            <h1>Library BD</h1>
            <small>Management System</small>
          </div>
        </div>
        <nav class="nav" aria-label="Main">
          ${NAV_ITEMS.map(
            (item) => `
              <a href="${item.hash}" class="${item.hash === activeHash ? 'active' : ''}">
                <span aria-hidden="true">${item.icon}</span> ${item.label}
              </a>`,
          ).join('')}
        </nav>
        <div class="sidebar-footer">
          <div class="user-chip">
            <div class="avatar" aria-hidden="true">${escapeHtml(initials(user.name))}</div>
            <div class="user-meta">
              <strong>${escapeHtml(user.name)}</strong><br />
              <span class="cell-sub">${escapeHtml(user.role)}</span>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" id="theme-toggle" type="button">
            ${isDark ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button class="btn btn-ghost btn-sm" id="logout-btn" type="button">🚪 Log out</button>
        </div>
      </aside>
      <div class="main">
        <header class="topbar">
          <div>
            <h2>${escapeHtml(title)}</h2>
            <p class="subtitle">${escapeHtml(subtitle)}</p>
          </div>
        </header>
        <main class="content" id="page-content"></main>
      </div>
    </div>`;

  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
  document.getElementById('logout-btn').addEventListener('click', () => {
    session.clear();
    location.hash = '#/login';
  });
  return document.getElementById('page-content');
}
