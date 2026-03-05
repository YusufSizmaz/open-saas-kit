import { registerAs } from '@nestjs/config';
import { z } from 'zod';

const DatabaseEnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  DB_POOL_MIN: z.coerce.number().default(5),
  DB_POOL_MAX: z.coerce.number().default(20),
  DB_STATEMENT_TIMEOUT: z.coerce.number().default(30000),
});

export const databaseConfig = registerAs('database', () => {
  const env = DatabaseEnvSchema.parse(process.env);
  return {
    url: env.DATABASE_URL,
    pool: { min: env.DB_POOL_MIN, max: env.DB_POOL_MAX },
    statementTimeout: env.DB_STATEMENT_TIMEOUT,
  };
});

export type DatabaseConfig = ReturnType<typeof databaseConfig>;
