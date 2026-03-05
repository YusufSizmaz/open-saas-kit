import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';

type Executor = Kysely<Database> | Transaction<Database>;

@Injectable()
export class InvitationsRepository {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  private getExecutor(trx?: Executor): Executor {
    return trx ?? this.db;
  }

  async create(
    data: {
      organization_id: string;
      email: string;
      role: string;
      invited_by: string;
      token_hash: string;
      expires_at: Date;
    },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .insertInto('invitations')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async findByTokenHash(tokenHash: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('invitations')
      .where('token_hash', '=', tokenHash)
      .where('status', '=', 'pending')
      .selectAll()
      .executeTakeFirst();
  }

  async findPendingByOrgAndEmail(orgId: string, email: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('invitations')
      .where('organization_id', '=', orgId)
      .where('email', '=', email)
      .where('status', '=', 'pending')
      .selectAll()
      .executeTakeFirst();
  }

  async listByOrg(orgId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('invitations')
      .where('organization_id', '=', orgId)
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute();
  }

  async countPendingByOrg(orgId: string, trx?: Executor): Promise<number> {
    const result = await this.getExecutor(trx)
      .selectFrom('invitations')
      .where('organization_id', '=', orgId)
      .where('status', '=', 'pending')
      .select(sql<number>`count(*)::int`.as('count'))
      .executeTakeFirstOrThrow();
    return result.count;
  }

  async updateStatus(
    id: string,
    status: string,
    acceptedAt?: Date,
    trx?: Executor,
  ) {
    const data: Record<string, unknown> = { status };
    if (acceptedAt) data['accepted_at'] = acceptedAt;

    return this.getExecutor(trx)
      .updateTable('invitations')
      .set(data)
      .where('id', '=', id)
      .execute();
  }

  async expirePendingInvitations(trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable('invitations')
      .set({ status: 'expired' })
      .where('status', '=', 'pending')
      .where('expires_at', '<', new Date())
      .execute();
  }
}
