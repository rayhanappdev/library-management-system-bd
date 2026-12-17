/** Bearer-token guard for protected API routes. */
import { verifyToken } from '../services/authService.js';
import { unauthorized } from '../utils/http.js';

/**
 * Returns the token claims for a request, or throws 401.
 * The frontend stores the token in localStorage and sends it as
 * `Authorization: Bearer <token>`.
 */
export function requireAuth(req, config) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw unauthorized('Login required');
  }
  return verifyToken(token, { secret: config.authSecret });
}
