import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';

type Executor = Kysely<Database> | Transaction<Database>;

@Injectable()
export class WebhooksRepository {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  private getExecutor(trx?: Executor): Executor {
    return trx ?? this.db;
  }

  // --- Endpoints ---

  async createEndpoint(
    data: {
      organization_id: string;
      url: string;
      secret: string;
      events: string[];
    },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .insertInto('webhook_endpoints')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async findEndpointById(id: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('webhook_endpoints')
      .where('id', '=', id)
      .selectAll()
      .executeTakeFirst();
  }

  async listEndpointsByOrg(orgId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('webhook_endpoints')
      .where('organization_id', '=', orgId)
      .where('is_active', '=', true)
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute();
  }

  async listActiveEndpointsByEvent(eventType: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('webhook_endpoints')
      .where('is_active', '=', true)
      .where('events', '@>', [eventType] as any)
      .selectAll()
      .execute();
  }

  async updateEndpoint(
    id: string,
    data: Partial<{ url: string; events: string[]; is_active: boolean }>,
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .updateTable('webhook_endpoints')
      .set(data)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst();
  }

  async deleteEndpoint(id: string, trx?: Executor) {
    return this.getExecutor(trx)
      .deleteFrom('webhook_endpoints')
      .where('id', '=', id)
      .execute();
  }

  // --- Deliveries ---

  async createDelivery(
    data: {
      webhook_endpoint_id: string;
      event_type: string;
      payload: unknown;
    },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .insertInto('webhook_deliveries')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async updateDelivery(
    id: string,
    data: Partial<{
      response_status: number | null;
      response_body: string | null;
      attempt: number;
      delivered_at: Date | null;
      failed_at: Date | null;
      next_retry_at: Date | null;
    }>,
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .updateTable('webhook_deliveries')
      .set(data)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst();
  }

  async listDeliveriesByEndpoint(endpointId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('webhook_deliveries')
      .where('webhook_endpoint_id', '=', endpointId)
      .selectAll()
      .orderBy('created_at', 'desc')
      .limit(50)
      .execute();
  }
}
