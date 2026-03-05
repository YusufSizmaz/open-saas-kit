import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';
import { BaseRepository } from '../../common/base.repository';

type Executor = Kysely<Database> | Transaction<Database>;

export interface CreateOrganizationData {
  name: string;
  slug: string;
  plan?: string;
}

export interface UpdateOrganizationData {
  name?: string;
  logo_url?: string | null;
  plan?: string;
}

@Injectable()
export class OrganizationsRepository extends BaseRepository<'organizations'> {
  constructor(@Inject(DATABASE_TOKEN) db: Kysely<Database>) {
    super(db, 'organizations');
  }

  async findBySlug(slug: string, trx?: Executor) {
    return this.baseQuery(trx)
      .where('slug', '=', slug)
      .selectAll()
      .executeTakeFirst();
  }

  async create(data: CreateOrganizationData, trx?: Executor) {
    return this.getExecutor(trx)
      .insertInto('organizations')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async update(id: string, data: UpdateOrganizationData, trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable('organizations')
      .set(data as any)
      .where('id', '=', id)
      .where('deleted_at', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async slugExists(slug: string, trx?: Executor): Promise<boolean> {
    const result = await this.baseQuery(trx)
      .where('slug', '=', slug)
      .select(sql<number>`1`.as('exists'))
      .executeTakeFirst();
    return !!result;
  }
}
