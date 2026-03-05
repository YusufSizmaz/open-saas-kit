import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';
import { BaseRepository } from '../../common/base.repository';

type Executor = Kysely<Database> | Transaction<Database>;

@Injectable()
export class ProjectsRepository extends BaseRepository<'projects'> {
  constructor(@Inject(DATABASE_TOKEN) db: Kysely<Database>) {
    super(db, 'projects');
  }

  async create(
    data: { organization_id: string; name: string; description?: string | null },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .insertInto('projects')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async update(
    id: string,
    data: { name?: string; description?: string | null; is_archived?: boolean },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .updateTable('projects')
      .set(data as any)
      .where('id', '=', id)
      .where('deleted_at', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async listByOrg(
    orgId: string,
    pagination: { cursor?: string; limit: number },
  ) {
    const query = this.baseQuery()
      .where('organization_id', '=', orgId)
      .selectAll();

    return this.paginate(query, pagination);
  }

  async countByOrg(orgId: string, trx?: Executor): Promise<number> {
    const result = await this.baseQuery(trx)
      .where('organization_id', '=', orgId)
      .select(sql<number>`count(*)::int`.as('count'))
      .executeTakeFirstOrThrow();
    return result.count;
  }
}
