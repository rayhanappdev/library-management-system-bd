/** Turns thrown errors into the standard JSON error envelope. */
import { HttpError, sendError } from '../utils/http.js';

export function handleError(res, error) {
  if (error instanceof HttpError) {
    return sendError(res, error.status, error.message);
  }
  console.error('Unexpected error:', error);
  return sendError(res, 500, 'Internal server error');
}
