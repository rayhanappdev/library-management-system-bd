/**
 * SPA entry point: hash-based routing with an auth guard.
 * Routes: #/login, #/dashboard, #/books, #/members, #/loans.
 */
import { applyStoredTheme } from './components/layout.js';
import { renderBooksPage } from './pages/booksPage.js';
import { renderDashboardPage } from './pages/dashboardPage.js';
import { renderLoansPage } from './pages/loansPage.js';
import { renderLoginPage } from './pages/loginPage.js';
import { renderMembersPage } from './pages/membersPage.js';
import { session } from './services/api.js';

const ROUTES = {
  '#/dashboard': renderDashboardPage,
  '#/books': renderBooksPage,
  '#/members': renderMembersPage,
  '#/loans': renderLoansPage,
};

function route() {
  const hash = location.hash || '#/dashboard';
  if (!session.isLoggedIn) {
    if (hash !== '#/login') location.hash = '#/login';
    renderLoginPage();
    return;
  }
  if (hash === '#/login' || !ROUTES[hash]) {
    location.hash = '#/dashboard';
    return;
  }
  ROUTES[hash]();
}

applyStoredTheme();
window.addEventListener('hashchange', route);
route();
