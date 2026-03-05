import { Module, Global } from '@nestjs/common';
import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import { Database } from '@opensaas/database';

import { databaseConfig, DatabaseConfig } from '../config';
import { DATABASE_TOKEN } from '../common/tokens';

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_TOKEN,
      useFactory: (config: DatabaseConfig) => {
        return new Kysely<Database>({
          dialect: new PostgresDialect({
            pool: new Pool({
              connectionString: config.url,
              min: config.pool.min,
              max: config.pool.max,
              idleTimeoutMillis: 30_000,
              connectionTimeoutMillis: 5_000,
              statement_timeout: config.statementTimeout,
            }),
          }),
        });
      },
      inject: [databaseConfig.KEY],
    },
  ],
  exports: [DATABASE_TOKEN],
})
export class DatabaseModule {}
