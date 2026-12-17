/**
 * Route table. Each entry: [method, path pattern, handler, { public }].
 * `:name` segments become params. Everything is authenticated except
 * the health check and login.
 */
import { loginController, meController } from '../controllers/authController.js';
import {
  createBook,
  deleteBook,
  getBook,
  listBooks,
  updateBook,
} from '../controllers/bookController.js';
import { dashboardStats } from '../controllers/dashboardController.js';
import { issueLoan, listLoans, returnLoan } from '../controllers/loanController.js';
import {
  createMember,
  deleteMember,
  getMember,
  listMembers,
  updateMember,
} from '../controllers/memberController.js';

export const routes = [
  ['GET', '/api/health', () => ({ status: 200, data: { status: 'ok', service: 'library-api' } }), { public: true }],
  ['POST', '/api/auth/login', loginController, { public: true }],
  ['GET', '/api/auth/me', meController],
  ['GET', '/api/dashboard', dashboardStats],
  ['GET', '/api/books', listBooks],
  ['POST', '/api/books', createBook],
  ['GET', '/api/books/:id', getBook],
  ['PUT', '/api/books/:id', updateBook],
  ['DELETE', '/api/books/:id', deleteBook],
  ['GET', '/api/members', listMembers],
  ['POST', '/api/members', createMember],
  ['GET', '/api/members/:id', getMember],
  ['PUT', '/api/members/:id', updateMember],
  ['DELETE', '/api/members/:id', deleteMember],
  ['GET', '/api/loans', listLoans],
  ['POST', '/api/loans/issue', issueLoan],
  ['POST', '/api/loans/:id/return', returnLoan],
];

/** Match a request against the route table; returns { handler, params, public } or null. */
export function matchRoute(method, pathname) {
  for (const [routeMethod, pattern, handler, options = {}] of routes) {
    if (routeMethod !== method) continue;
    const patternParts = pattern.split('/').filter(Boolean);
    const pathParts = pathname.split('/').filter(Boolean);
    if (patternParts.length !== pathParts.length) continue;
    const params = {};
    let matched = true;
    patternParts.forEach((part, i) => {
      if (part.startsWith(':')) params[part.slice(1)] = decodeURIComponent(pathParts[i]);
      else if (part !== pathParts[i]) matched = false;
    });
    if (matched) return { handler, params, public: Boolean(options.public) };
  }
  return null;
}
