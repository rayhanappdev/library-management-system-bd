/** Entry point: `node backend/src/server.js` (or `npm start`). */
import { createApp } from './app.js';
import { config } from './config/config.js';
import { createStore } from './models/store.js';

const store = createStore({ filePath: config.dbFile });
const server = createApp({ store, config });

server.listen(config.port, () => {
  console.log(`Library Management System running at http://localhost:${config.port}`);
  console.log(`API health check: http://localhost:${config.port}/api/health`);
  console.log('Seeded login → username: admin, password: admin123');
});
