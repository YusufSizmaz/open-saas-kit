import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';

type Executor = Kysely<Database> | Transaction<Database>;

@Injectable()
export class ApiKeysRepository {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  private getExecutor(trx?: Executor): Executor {
    return trx ?? this.db;
  }

  async create(
    data: {
      organization_id: string;
      name: string;
      key_hash: string;
      key_prefix: string;
      expires_at?: Date | null;
    },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .insertInto('api_keys')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async findByKeyHash(keyHash: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('api_keys')
      .where('key_hash', '=', keyHash)
      .where('revoked_at', 'is', null)
      .selectAll()
      .executeTakeFirst();
  }

  async findById(id: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('api_keys')
      .where('id', '=', id)
      .where('revoked_at', 'is', null)
      .selectAll()
      .executeTakeFirst();
  }

  async listByOrg(orgId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('api_keys')
      .where('organization_id', '=', orgId)
      .where('revoked_at', 'is', null)
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute();
  }

  async revoke(id: string, trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable('api_keys')
      .set({ revoked_at: new Date() })
      .where('id', '=', id)
      .where('revoked_at', 'is', null)
      .execute();
  }

  async updateLastUsed(id: string, trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable('api_keys')
      .set({ last_used_at: new Date() })
      .where('id', '=', id)
      .execute();
  }

  async countByOrg(orgId: string, trx?: Executor): Promise<number> {
    const result = await this.getExecutor(trx)
      .selectFrom('api_keys')
      .where('organization_id', '=', orgId)
      .where('revoked_at', 'is', null)
      .select(sql<number>`count(*)::int`.as('count'))
      .executeTakeFirstOrThrow();
    return result.count;
  }
}
