/** Authentication endpoints. */
import { login } from '../services/authService.js';

export function loginController({ store, config, body }) {
  const result = login(store, body, {
    secret: config.authSecret,
    ttlHours: config.tokenTtlHours,
  });
  return { status: 200, data: result };
}

export function meController({ user }) {
  return {
    status: 200,
    data: { id: user.sub, username: user.username, name: user.name, role: user.role },
  };
}
