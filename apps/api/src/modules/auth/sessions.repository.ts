import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';

type Executor = Kysely<Database> | Transaction<Database>;

@Injectable()
export class SessionsRepository {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  private getExecutor(trx?: Executor): Executor {
    return trx ?? this.db;
  }

  async create(
    data: {
      user_id: string;
      refresh_token_hash: string;
      ip_address: string;
      user_agent: string;
      device_name: string | null;
      location: string | null;
    },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .insertInto('sessions')
      .values({
        ...data,
        last_active_at: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async findByTokenHash(tokenHash: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('sessions')
      .where('refresh_token_hash', '=', tokenHash)
      .where('revoked_at', 'is', null)
      .selectAll()
      .executeTakeFirst();
  }

  async findById(id: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('sessions')
      .where('id', '=', id)
      .selectAll()
      .executeTakeFirst();
  }

  async listByUser(userId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('sessions')
      .where('user_id', '=', userId)
      .where('revoked_at', 'is', null)
      .selectAll()
      .orderBy('last_active_at', 'desc')
      .execute();
  }

  async updateTokenHash(
    id: string,
    newTokenHash: string,
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .updateTable('sessions')
      .set({
        refresh_token_hash: newTokenHash,
        last_active_at: new Date(),
      })
      .where('id', '=', id)
      .execute();
  }

  async revoke(id: string, trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable('sessions')
      .set({ revoked_at: new Date() })
      .where('id', '=', id)
      .execute();
  }

  async revokeAllByUser(userId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable('sessions')
      .set({ revoked_at: new Date() })
      .where('user_id', '=', userId)
      .where('revoked_at', 'is', null)
      .execute();
  }

  async revokeAllExcept(userId: string, sessionId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable('sessions')
      .set({ revoked_at: new Date() })
      .where('user_id', '=', userId)
      .where('id', '!=', sessionId)
      .where('revoked_at', 'is', null)
      .execute();
  }
}
