import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';

type Executor = Kysely<Database> | Transaction<Database>;

export interface AuditLogEntry {
  organization_id?: string | null;
  actor_id?: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata?: unknown;
  ip_address?: string | null;
}

@Injectable()
export class AuditLogRepository {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  private getExecutor(trx?: Executor): Executor {
    return trx ?? this.db;
  }

  async record(entry: AuditLogEntry, trx?: Executor) {
    return this.getExecutor(trx)
      .insertInto('audit_logs')
      .values(entry)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async listByOrg(
    orgId: string,
    options: { cursor?: string; limit: number; retentionDays?: number },
    trx?: Executor,
  ) {
    let query = this.getExecutor(trx)
      .selectFrom('audit_logs')
      .where('organization_id', '=', orgId);

    if (options.retentionDays) {
      const cutoff = new Date(Date.now() - options.retentionDays * 24 * 60 * 60 * 1000);
      query = query.where('created_at', '>=', cutoff);
    }

    query = query
      .orderBy('created_at', 'desc')
      .orderBy('id', 'desc')
      .limit(options.limit + 1);

    if (options.cursor) {
      query = query.where('id', '<', options.cursor);
    }

    const rows = await query.selectAll().execute();
    const hasMore = rows.length > options.limit;
    const items = hasMore ? rows.slice(0, options.limit) : rows;

    return {
      items,
      nextCursor: hasMore ? items[items.length - 1]!.id : null,
      hasMore,
    };
  }

  async listByActor(actorId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('audit_logs')
      .where('actor_id', '=', actorId)
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute();
  }

  async listByEntity(entityType: string, entityId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('audit_logs')
      .where('entity_type', '=', entityType)
      .where('entity_id', '=', entityId)
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute();
  }
}
