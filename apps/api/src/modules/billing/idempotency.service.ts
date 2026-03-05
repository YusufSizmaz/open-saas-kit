import { Injectable, Inject } from '@nestjs/common';
import { Kysely, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';

@Injectable()
export class IdempotencyService {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  async get(key: string): Promise<unknown | null> {
    const row = await this.db
      .selectFrom('idempotency_keys')
      .where('key', '=', key)
      .where('expires_at', '>', new Date())
      .select(['response', 'status_code'])
      .executeTakeFirst();

    if (!row) return null;
    return row.response;
  }

  async set(
    key: string,
    response: unknown,
    statusCode: number = 200,
  ): Promise<void> {
    await this.db
      .insertInto('idempotency_keys')
      .values({
        key,
        response: JSON.stringify(response),
        status_code: statusCode,
        expires_at: sql`now() + interval '24 hours'`,
      })
      .onConflict((oc) => oc.column('key').doNothing())
      .execute();
  }
}
