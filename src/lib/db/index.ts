import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';
import { fileURLToPath } from 'url';
import { resolve, dirname } from 'path';

const localDbUrl = (() => {
  const dir = dirname(fileURLToPath(import.meta.url));
  const abs = resolve(dir, '../../../data/local.db');
  const url = `file:${abs.replace(/\\/g, '/')}`;
  console.log('[DB] localDbUrl:', url);
  return url;
})();

const client = createClient({
  url: import.meta.env.TURSO_DATABASE_URL ?? localDbUrl,
  authToken: import.meta.env.TURSO_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
