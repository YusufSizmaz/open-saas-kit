import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Kysely } from 'kysely';
import { Database } from '@opensaas/database';
import {
  type SubscriptionResponse,
  type InvoiceResponse,
  type SubscribeInput,
} from '@opensaas/api-contract';
import { type Result, ok, err, type AppError, SubscriptionPlan } from '@opensaas/shared';

import { DATABASE_TOKEN } from '../../common/tokens';
import {
  DOMAIN_EVENTS,
  SubscriptionChangedEvent,
  SubscriptionCanceledEvent,
} from '../../common/events/domain-events';
import { BillingRepository } from './billing.repository';
import { BillingMapper } from './billing.mapper';
import { IdempotencyService } from './idempotency.service';

@Injectable()
export class BillingService {
  constructor(
    @Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>,
    private readonly billingRepo: BillingRepository,
    private readonly idempotencyService: IdempotencyService,
    private readonly eventEmitter: EventEmitter2,
    private readonly config: ConfigService,
  ) {}

  async getSubscription(orgId: string): Promise<Result<SubscriptionResponse, AppError>> {
    const subscription = await this.billingRepo.findSubscriptionByOrg(orgId);
    if (!subscription) {
      return err({ code: 'NOT_FOUND', message: 'No subscription found' });
    }
    return ok(BillingMapper.toSubscriptionResponse(subscription));
  }

  async getInvoices(orgId: string): Promise<InvoiceResponse[]> {
    const invoices = await this.billingRepo.listInvoicesByOrg(orgId);
    return BillingMapper.toInvoiceListResponse(invoices);
  }

  async subscribe(
    orgId: string,
    input: SubscribeInput,
    userId: string,
    idempotencyKey?: string,
  ): Promise<Result<SubscriptionResponse, AppError>> {
    // Idempotency check
    if (idempotencyKey) {
      const cached = await this.idempotencyService.get(idempotencyKey);
      if (cached) return ok(cached as SubscriptionResponse);
    }

    return this.db.transaction().execute(async (trx) => {
      // Check existing subscription
      const existing = await this.billingRepo.findSubscriptionByOrg(orgId, trx);
      if (existing && existing.status === 'active' && existing.plan === input.plan) {
        return err({ code: 'CONFLICT', message: 'Already on this plan' });
      }

      const oldPlan = existing?.plan || SubscriptionPlan.FREE;
      const now = new Date();
      const periodEnd = new Date(now);
      periodEnd.setMonth(periodEnd.getMonth() + 1);

      let subscription;

      if (existing) {
        // Upgrade/change existing subscription
        subscription = await this.billingRepo.updateSubscription(
          existing.id,
          {
            plan: input.plan,
            status: 'active',
            current_period_start: now,
            current_period_end: periodEnd,
            canceled_at: null,
          },
          trx,
        );
      } else {
        // Create new subscription
        subscription = await this.billingRepo.createSubscription(
          {
            organization_id: orgId,
            plan: input.plan,
            status: 'active',
            current_period_start: now,
            current_period_end: periodEnd,
          },
          trx,
        );
      }

      if (!subscription) {
        return err({ code: 'INTERNAL_ERROR', message: 'Failed to create subscription' });
      }

      // Update org plan
      await trx
        .updateTable('organizations')
        .set({ plan: input.plan })
        .where('id', '=', orgId)
        .execute();

      const response = BillingMapper.toSubscriptionResponse(subscription);

      // Store idempotency result
      if (idempotencyKey) {
        await this.idempotencyService.set(idempotencyKey, response);
      }

      this.eventEmitter.emit(
        DOMAIN_EVENTS.SUBSCRIPTION_CHANGED,
        new SubscriptionChangedEvent(orgId, oldPlan, input.plan),
      );

      return ok(response);
    });
  }

  async cancelSubscription(
    orgId: string,
    userId: string,
  ): Promise<Result<SubscriptionResponse, AppError>> {
    const subscription = await this.billingRepo.findSubscriptionByOrg(orgId);
    if (!subscription) {
      return err({ code: 'NOT_FOUND', message: 'No active subscription' });
    }
    if (subscription.status === 'canceled') {
      return err({ code: 'CONFLICT', message: 'Subscription already canceled' });
    }

    // Cancel at end of period (not immediately)
    const updated = await this.billingRepo.updateSubscription(subscription.id, {
      status: 'canceled',
      canceled_at: new Date(),
    });

    if (!updated) {
      return err({ code: 'INTERNAL_ERROR', message: 'Failed to cancel subscription' });
    }

    this.eventEmitter.emit(
      DOMAIN_EVENTS.SUBSCRIPTION_CANCELED,
      new SubscriptionCanceledEvent(orgId, subscription.plan),
    );

    return ok(BillingMapper.toSubscriptionResponse(updated));
  }

  /**
   * Handle Stripe webhook events.
   * In production, verify Stripe signature before calling this.
   */
  async handleStripeWebhook(
    eventType: string,
    payload: Record<string, any>,
  ): Promise<Result<void, AppError>> {
    switch (eventType) {
      case 'checkout.session.completed':
        return this.handleCheckoutCompleted(payload);
      case 'invoice.payment_succeeded':
        return this.handlePaymentSucceeded(payload);
      case 'invoice.payment_failed':
        return this.handlePaymentFailed(payload);
      case 'customer.subscription.updated':
        return this.handleSubscriptionUpdated(payload);
      case 'customer.subscription.deleted':
        return this.handleSubscriptionDeleted(payload);
      default:
        return ok(undefined);
    }
  }

  private async handleCheckoutCompleted(
    payload: Record<string, any>,
  ): Promise<Result<void, AppError>> {
    const { subscription: externalId, metadata } = payload;
    const orgId = metadata?.organizationId;
    if (!orgId || !externalId) return ok(undefined);

    const existing = await this.billingRepo.findSubscriptionByOrg(orgId);
    if (existing) {
      await this.billingRepo.updateSubscription(existing.id, {
        external_id: externalId,
        status: 'active',
      });
    }
    return ok(undefined);
  }

  private async handlePaymentSucceeded(
    payload: Record<string, any>,
  ): Promise<Result<void, AppError>> {
    const { id: externalInvoiceId, subscription: subExternalId, amount_paid, period_start, period_end, hosted_invoice_url } = payload;

    const subscription = subExternalId
      ? await this.billingRepo.findSubscriptionByExternalId(subExternalId)
      : null;

    if (!subscription) return ok(undefined);

    // Check if invoice already recorded
    const existingInvoice = await this.billingRepo.findInvoiceByExternalId(externalInvoiceId);
    if (existingInvoice) {
      await this.billingRepo.updateInvoice(existingInvoice.id, {
        status: 'paid',
        paid_at: new Date(),
      });
    } else {
      await this.billingRepo.createInvoice({
        organization_id: subscription.organization_id,
        subscription_id: subscription.id,
        external_id: externalInvoiceId,
        amount_cents: amount_paid ?? 0,
        status: 'paid',
        period_start: new Date(period_start * 1000),
        period_end: new Date(period_end * 1000),
        paid_at: new Date(),
        hosted_invoice_url: hosted_invoice_url ?? null,
      });
    }

    // Update subscription period
    await this.billingRepo.updateSubscription(subscription.id, {
      status: 'active',
      current_period_start: new Date(period_start * 1000),
      current_period_end: new Date(period_end * 1000),
    });

    return ok(undefined);
  }

  private async handlePaymentFailed(
    payload: Record<string, any>,
  ): Promise<Result<void, AppError>> {
    const { subscription: subExternalId } = payload;
    if (!subExternalId) return ok(undefined);

    const subscription = await this.billingRepo.findSubscriptionByExternalId(subExternalId);
    if (!subscription) return ok(undefined);

    await this.billingRepo.updateSubscription(subscription.id, {
      status: 'past_due',
    });

    return ok(undefined);
  }

  private async handleSubscriptionUpdated(
    payload: Record<string, any>,
  ): Promise<Result<void, AppError>> {
    const { id: externalId, status, current_period_start, current_period_end } = payload;

    const subscription = await this.billingRepo.findSubscriptionByExternalId(externalId);
    if (!subscription) return ok(undefined);

    await this.billingRepo.updateSubscription(subscription.id, {
      status,
      current_period_start: new Date(current_period_start * 1000),
      current_period_end: new Date(current_period_end * 1000),
    });

    return ok(undefined);
  }

  private async handleSubscriptionDeleted(
    payload: Record<string, any>,
  ): Promise<Result<void, AppError>> {
    const { id: externalId } = payload;

    const subscription = await this.billingRepo.findSubscriptionByExternalId(externalId);
    if (!subscription) return ok(undefined);

    await this.billingRepo.updateSubscription(subscription.id, {
      status: 'canceled',
      canceled_at: new Date(),
    });

    // Downgrade org to free
    await this.db
      .updateTable('organizations')
      .set({ plan: SubscriptionPlan.FREE })
      .where('id', '=', subscription.organization_id)
      .execute();

    this.eventEmitter.emit(
      DOMAIN_EVENTS.SUBSCRIPTION_CANCELED,
      new SubscriptionCanceledEvent(subscription.organization_id, subscription.plan),
    );

    return ok(undefined);
  }
}
