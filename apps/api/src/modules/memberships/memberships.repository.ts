import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';

type Executor = Kysely<Database> | Transaction<Database>;

@Injectable()
export class MembershipsRepository {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  private getExecutor(trx?: Executor): Executor {
    return trx ?? this.db;
  }

  async findById(id: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('memberships')
      .where('id', '=', id)
      .selectAll()
      .executeTakeFirst();
  }

  async findByUserAndOrg(userId: string, orgId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('memberships')
      .where('user_id', '=', userId)
      .where('organization_id', '=', orgId)
      .selectAll()
      .executeTakeFirst();
  }

  async findByOrgAndEmail(orgId: string, email: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('memberships')
      .innerJoin('users', 'users.id', 'memberships.user_id')
      .where('memberships.organization_id', '=', orgId)
      .where('users.email', '=', email)
      .where('users.deleted_at', 'is', null)
      .selectAll('memberships')
      .executeTakeFirst();
  }

  async listByOrg(orgId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('memberships')
      .innerJoin('users', 'users.id', 'memberships.user_id')
      .where('memberships.organization_id', '=', orgId)
      .where('users.deleted_at', 'is', null)
      .select([
        'memberships.id',
        'memberships.user_id',
        'memberships.organization_id',
        'memberships.role',
        'memberships.created_at',
        'users.name as user_name',
        'users.email as user_email',
        'users.avatar_url as user_avatar_url',
      ])
      .orderBy('memberships.created_at', 'asc')
      .execute();
  }

  async listByUser(userId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('memberships')
      .innerJoin('organizations', 'organizations.id', 'memberships.organization_id')
      .where('memberships.user_id', '=', userId)
      .where('organizations.deleted_at', 'is', null)
      .select([
        'memberships.id',
        'memberships.role',
        'organizations.id as org_id',
        'organizations.name as org_name',
        'organizations.slug as org_slug',
        'organizations.logo_url as org_logo_url',
        'organizations.plan as org_plan',
      ])
      .execute();
  }

  async create(
    data: { user_id: string; organization_id: string; role: string },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .insertInto('memberships')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async updateRole(id: string, role: string, trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable('memberships')
      .set({ role })
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async remove(id: string, trx?: Executor) {
    return this.getExecutor(trx)
      .deleteFrom('memberships')
      .where('id', '=', id)
      .execute();
  }

  async countByOrg(orgId: string, trx?: Executor): Promise<number> {
    const result = await this.getExecutor(trx)
      .selectFrom('memberships')
      .where('organization_id', '=', orgId)
      .select(sql<number>`count(*)::int`.as('count'))
      .executeTakeFirstOrThrow();
    return result.count;
  }

  async findOwnerByOrg(orgId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('memberships')
      .where('organization_id', '=', orgId)
      .where('role', '=', 'owner')
      .selectAll()
      .executeTakeFirst();
  }

  async findOwnedOrgsByUser(userId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('memberships')
      .innerJoin('organizations', 'organizations.id', 'memberships.organization_id')
      .where('memberships.user_id', '=', userId)
      .where('memberships.role', '=', 'owner')
      .where('organizations.deleted_at', 'is', null)
      .select([
        'organizations.id as organization_id',
        'organizations.name as organization_name',
      ])
      .execute();
  }
}
