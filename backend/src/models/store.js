/**
 * JSON-file persistence layer.
 *
 * The whole database is one JSON document ({ users, books, members,
 * loans }). It is loaded once at startup, kept in memory, and written
 * back atomically (temp file + rename) after every mutation. That is
 * plenty for a single-library deployment and keeps the project at
 * zero external dependencies. Pass `filePath: null` for an in-memory
 * store (used by the tests).
 */
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { buildSeedData } from '../config/seed.js';

export function createStore({ filePath = null, seed = buildSeedData() } = {}) {
  let data;
  if (filePath && fs.existsSync(filePath)) {
    data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } else {
    data = structuredClone(seed);
  }

  function save() {
    if (!filePath) return;
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, filePath);
  }

  // Persist the seed immediately so the file exists after first run.
  if (filePath && !fs.existsSync(filePath)) save();

  return {
    get data() {
      return data;
    },
    save,
    /** Generate a readable unique id like "book-3f9a…". */
    nextId(prefix) {
      return `${prefix}-${randomUUID().slice(0, 8)}`;
    },
    find(collection, id) {
      return data[collection].find((item) => item.id === id) || null;
    },
    insert(collection, item) {
      data[collection].push(item);
      save();
      return item;
    },
    remove(collection, id) {
      const index = data[collection].findIndex((item) => item.id === id);
      if (index === -1) return false;
      data[collection].splice(index, 1);
      save();
      return true;
    },
  };
}
