/** Small HTTP helpers shared by controllers and middleware. */

/** Error type that maps cleanly onto an HTTP status code. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const badRequest = (message) => new HttpError(400, message);
export const unauthorized = (message = 'Unauthorized') => new HttpError(401, message);
export const notFound = (message = 'Not found') => new HttpError(404, message);
export const conflict = (message) => new HttpError(409, message);

/** Send a JSON response with a consistent envelope: { ok, data } / { ok, error }. */
export function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

export const sendData = (res, status, data) => sendJson(res, status, { ok: true, data });
export const sendError = (res, status, message) =>
  sendJson(res, status, { ok: false, error: message });
