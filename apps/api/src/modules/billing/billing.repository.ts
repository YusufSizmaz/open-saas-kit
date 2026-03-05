import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';

type Executor = Kysely<Database> | Transaction<Database>;

@Injectable()
export class BillingRepository {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  private getExecutor(trx?: Executor): Executor {
    return trx ?? this.db;
  }

  // --- Subscriptions ---

  async findSubscriptionByOrg(orgId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('subscriptions')
      .where('organization_id', '=', orgId)
      .selectAll()
      .orderBy('created_at', 'desc')
      .executeTakeFirst();
  }

  async findSubscriptionByExternalId(externalId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('subscriptions')
      .where('external_id', '=', externalId)
      .selectAll()
      .executeTakeFirst();
  }

  async createSubscription(
    data: {
      organization_id: string;
      plan: string;
      status: string;
      external_id?: string | null;
      current_period_start: Date;
      current_period_end: Date;
    },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .insertInto('subscriptions')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async updateSubscription(
    id: string,
    data: Partial<{
      plan: string;
      status: string;
      external_id: string | null;
      current_period_start: Date;
      current_period_end: Date;
      canceled_at: Date | null;
    }>,
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .updateTable('subscriptions')
      .set(data)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst();
  }

  // --- Invoices ---

  async listInvoicesByOrg(orgId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('invoices')
      .where('organization_id', '=', orgId)
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute();
  }

  async findInvoiceByExternalId(externalId: string, trx?: Executor) {
    return this.getExecutor(trx)
      .selectFrom('invoices')
      .where('external_id', '=', externalId)
      .selectAll()
      .executeTakeFirst();
  }

  async createInvoice(
    data: {
      organization_id: string;
      subscription_id: string;
      external_id?: string | null;
      amount_cents: number;
      currency?: string;
      status: string;
      period_start: Date;
      period_end: Date;
      paid_at?: Date | null;
      hosted_invoice_url?: string | null;
    },
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .insertInto('invoices')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async updateInvoice(
    id: string,
    data: Partial<{
      status: string;
      paid_at: Date | null;
      hosted_invoice_url: string | null;
    }>,
    trx?: Executor,
  ) {
    return this.getExecutor(trx)
      .updateTable('invoices')
      .set(data)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst();
  }
}
