import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';

import { type Database } from './types';

export interface DatabaseOptions {
  connectionString: string;
  pool?: {
    min?: number;
    max?: number;
  };
}

export function createDatabase(options: DatabaseOptions): Kysely<Database> {
  const dialect = new PostgresDialect({
    pool: new Pool({
      connectionString: options.connectionString,
      min: options.pool?.min ?? 2,
      max: options.pool?.max ?? 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      statement_timeout: 30_000,
    }),
  });

  return new Kysely<Database>({ dialect });
}
