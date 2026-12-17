/**
 * API client. Wraps fetch with the auth token (localStorage), the
 * backend's { ok, data | error } envelope, and a typed ApiError so
 * pages can show friendly messages. A 401 clears the session and
 * sends the user back to the login page.
 */

const TOKEN_KEY = 'lms-token';
const USER_KEY = 'lms-user';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const session = {
  get token() {
    return localStorage.getItem(TOKEN_KEY);
  },
  get user() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },
  save(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  get isLoggedIn() {
    return Boolean(this.token);
  },
};

async function request(method, path, body) {
  let response;
  try {
    response = await fetch(path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(session.token ? { Authorization: `Bearer ${session.token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the backend running?');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.ok === false) {
    if (response.status === 401 && session.isLoggedIn) {
      session.clear();
      location.hash = '#/login';
    }
    throw new ApiError(response.status, payload.error || `Request failed (${response.status})`);
  }
  return payload.data;
}

const get = (path) => request('GET', path);
const post = (path, body) => request('POST', path, body);
const put = (path, body) => request('PUT', path, body);
const del = (path) => request('DELETE', path);

const withQuery = (path, params) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== '' && value != null),
  );
  const text = query.toString();
  return text ? `${path}?${text}` : path;
};

export const api = {
  login: (username, password) => post('/api/auth/login', { username, password }),
  me: () => get('/api/auth/me'),
  dashboard: () => get('/api/dashboard'),
  books: (filters = {}) => get(withQuery('/api/books', filters)),
  createBook: (book) => post('/api/books', book),
  updateBook: (id, book) => put(`/api/books/${id}`, book),
  deleteBook: (id) => del(`/api/books/${id}`),
  members: (filters = {}) => get(withQuery('/api/members', filters)),
  createMember: (member) => post('/api/members', member),
  updateMember: (id, member) => put(`/api/members/${id}`, member),
  deleteMember: (id) => del(`/api/members/${id}`),
  loans: (filters = {}) => get(withQuery('/api/loans', filters)),
  issueBook: (bookId, memberId, loanDays) => post('/api/loans/issue', { bookId, memberId, loanDays }),
  returnBook: (loanId) => post(`/api/loans/${loanId}/return`, {}),
};
