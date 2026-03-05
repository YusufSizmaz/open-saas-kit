import { Kysely, Transaction, SelectQueryBuilder, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { EntityNotFoundError } from './errors';

type Executor = Kysely<Database> | Transaction<Database>;

export abstract class BaseRepository<
  TableName extends keyof Database & string,
> {
  constructor(
    protected readonly db: Kysely<Database>,
    protected readonly tableName: TableName,
  ) {}

  protected getExecutor(trx?: Executor): Executor {
    return trx ?? this.db;
  }

  protected baseQuery(trx?: Executor): any {
    const executor = this.getExecutor(trx);
    return executor
      .selectFrom(this.tableName)
      .where(`${this.tableName}.deleted_at` as any, 'is', null);
  }

  async findById(id: string, trx?: Executor): Promise<any> {
    return this.baseQuery(trx)
      .where(`${this.tableName}.id` as any, '=', id)
      .selectAll()
      .executeTakeFirst();
  }

  async findByIdOrThrow(id: string, trx?: Executor): Promise<any> {
    const entity = await this.findById(id, trx);
    if (!entity) throw new EntityNotFoundError(this.tableName, id);
    return entity;
  }

  async softDelete(id: string, deletedBy: string, trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable(this.tableName)
      .set({ deleted_at: sql`now()`, deleted_by: deletedBy } as any)
      .where(`${this.tableName}.id` as any, '=', id)
      .where(`${this.tableName}.deleted_at` as any, 'is', null)
      .execute();
  }

  async paginate(
    query: SelectQueryBuilder<Database, TableName, any>,
    pagination: { cursor?: string; limit: number },
  ) {
    const { cursor, limit } = pagination;

    let paginatedQuery = query
      .orderBy(`${this.tableName}.created_at` as any, 'desc')
      .orderBy(`${this.tableName}.id` as any, 'desc')
      .limit(limit + 1);

    if (cursor) {
      paginatedQuery = paginatedQuery.where(
        `${this.tableName}.id` as any,
        '<',
        cursor,
      );
    }

    const rows = await paginatedQuery.execute();
    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;

    return {
      items,
      nextCursor: hasMore ? (items[items.length - 1] as any)['id'] : null,
      previousCursor: cursor ?? null,
      hasMore,
    };
  }
}
