/**
 * HTTP application: routes /api/* to controllers and serves the
 * frontend SPA as static files for everything else.
 * Built only on node:http — no external dependencies.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { requireAuth } from './middleware/auth.js';
import { parseJsonBody } from './middleware/bodyParser.js';
import { handleError } from './middleware/errorHandler.js';
import { matchRoute } from './routes/apiRoutes.js';
import { notFound, sendData } from './utils/http.js';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function serveStatic(req, res, frontendDir, pathname) {
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.join(frontendDir, relative);
  // Path-traversal guard: the resolved file must stay inside frontend/.
  if (!filePath.startsWith(frontendDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    // SPA fallback: unknown non-API paths get the app shell.
    const index = path.join(frontendDir, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
    return res.end(fs.readFileSync(index));
  }
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[path.extname(filePath)] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  return res.end(fs.readFileSync(filePath));
}

export function createApp({ store, config }) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    try {
      if (!url.pathname.startsWith('/api/')) {
        if (req.method !== 'GET') throw notFound('Not found');
        return serveStatic(req, res, config.frontendDir, url.pathname);
      }
      const route = matchRoute(req.method, url.pathname);
      if (!route) throw notFound(`No route for ${req.method} ${url.pathname}`);
      const user = route.public ? null : requireAuth(req, config);
      const body = await parseJsonBody(req);
      const { status, data } = await route.handler({
        store,
        config,
        body,
        params: route.params,
        query: url.searchParams,
        user,
      });
      return sendData(res, status, data);
    } catch (error) {
      return handleError(res, error);
    }
  });
}
