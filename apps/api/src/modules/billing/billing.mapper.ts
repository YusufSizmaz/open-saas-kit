import { type SubscriptionResponse, type InvoiceResponse } from '@opensaas/api-contract';
import { type SubscriptionsTable, type InvoicesTable } from '@opensaas/database';
import { type Selectable } from 'kysely';

type SubscriptionEntity = Selectable<SubscriptionsTable>;
type InvoiceEntity = Selectable<InvoicesTable>;

export class BillingMapper {
  static toSubscriptionResponse(entity: SubscriptionEntity): SubscriptionResponse {
    return {
      id: entity.id,
      plan: entity.plan,
      status: entity.status,
      currentPeriodStart: entity.current_period_start,
      currentPeriodEnd: entity.current_period_end,
      canceledAt: entity.canceled_at,
    };
  }

  static toInvoiceResponse(entity: InvoiceEntity): InvoiceResponse {
    return {
      id: entity.id,
      amountCents: entity.amount_cents,
      currency: entity.currency,
      status: entity.status,
      periodStart: entity.period_start,
      periodEnd: entity.period_end,
      paidAt: entity.paid_at,
      hostedInvoiceUrl: entity.hosted_invoice_url,
    };
  }

  static toInvoiceListResponse(entities: InvoiceEntity[]): InvoiceResponse[] {
    return entities.map(BillingMapper.toInvoiceResponse);
  }
}
