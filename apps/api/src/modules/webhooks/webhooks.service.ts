import { Injectable, Inject } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'node:crypto';
import { type Result, ok, err, type AppError, PLAN_LIMITS } from '@opensaas/shared';

import { WebhooksRepository } from './webhooks.repository';
import { EMAIL_QUEUE } from '../notifications/bull.module';

const WEBHOOK_QUEUE = 'webhook-delivery';

// Retry backoff: 1min, 5min, 30min, 2h, 24h
const RETRY_DELAYS = [60_000, 300_000, 1_800_000, 7_200_000, 86_400_000];
const MAX_ATTEMPTS = 5;

@Injectable()
export class WebhooksService {
  constructor(private readonly webhooksRepo: WebhooksRepository) {}

  async listEndpoints(orgId: string) {
    return this.webhooksRepo.listEndpointsByOrg(orgId);
  }

  async createEndpoint(
    orgId: string,
    input: { url: string; events: string[] },
    orgPlan: string,
  ): Promise<Result<any, AppError>> {
    // Check plan limits
    const limits = PLAN_LIMITS[orgPlan as keyof typeof PLAN_LIMITS];
    if (limits) {
      const existing = await this.webhooksRepo.listEndpointsByOrg(orgId);
      if (existing.length >= limits.maxWebhooks) {
        return err({
          code: 'PLAN_LIMIT_EXCEEDED',
          message: `Plan allows max ${limits.maxWebhooks} webhook endpoints`,
        });
      }
    }

    const secret = `whsec_${crypto.randomBytes(24).toString('hex')}`;
    const endpoint = await this.webhooksRepo.createEndpoint({
      organization_id: orgId,
      url: input.url,
      secret,
      events: input.events,
    });

    return ok({ ...endpoint, secret });
  }

  async updateEndpoint(
    id: string,
    orgId: string,
    input: Partial<{ url: string; events: string[]; is_active: boolean }>,
  ): Promise<Result<any, AppError>> {
    const endpoint = await this.webhooksRepo.findEndpointById(id);
    if (!endpoint || endpoint.organization_id !== orgId) {
      return err({ code: 'NOT_FOUND', message: 'Webhook endpoint not found' });
    }

    const updated = await this.webhooksRepo.updateEndpoint(id, input);
    return ok(updated);
  }

  async deleteEndpoint(id: string, orgId: string): Promise<Result<void, AppError>> {
    const endpoint = await this.webhooksRepo.findEndpointById(id);
    if (!endpoint || endpoint.organization_id !== orgId) {
      return err({ code: 'NOT_FOUND', message: 'Webhook endpoint not found' });
    }

    await this.webhooksRepo.deleteEndpoint(id);
    return ok(undefined);
  }

  /**
   * Sign a webhook payload with HMAC-SHA256
   */
  static signPayload(payload: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(payload).digest('hex');
  }

  /**
   * Dispatch an event to all subscribed webhook endpoints.
   * In production, this should enqueue BullMQ jobs for async delivery.
   */
  async dispatch(eventType: string, payload: Record<string, any>): Promise<void> {
    const endpoints = await this.webhooksRepo.listActiveEndpointsByEvent(eventType);

    for (const endpoint of endpoints) {
      const payloadString = JSON.stringify(payload);
      const signature = WebhooksService.signPayload(payloadString, endpoint.secret);

      // Create delivery record
      const delivery = await this.webhooksRepo.createDelivery({
        webhook_endpoint_id: endpoint.id,
        event_type: eventType,
        payload,
      });

      // Attempt delivery
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10_000);

        const response = await fetch(endpoint.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-opensaas-signature': `sha256=${signature}`,
            'x-opensaas-event': eventType,
            'x-opensaas-delivery': delivery.id,
          },
          body: payloadString,
          signal: controller.signal,
        });

        clearTimeout(timeout);

        const responseBody = await response.text().catch(() => '');

        if (response.ok) {
          await this.webhooksRepo.updateDelivery(delivery.id, {
            response_status: response.status,
            response_body: responseBody.substring(0, 1000),
            delivered_at: new Date(),
          });
        } else {
          await this.scheduleRetry(delivery.id, 1, response.status, responseBody, endpoint.id);
        }
      } catch (error: any) {
        await this.scheduleRetry(delivery.id, 1, null, error.message, endpoint.id);
      }
    }
  }

  private async scheduleRetry(
    deliveryId: string,
    attempt: number,
    status: number | null,
    responseBody: string,
    endpointId: string,
  ): Promise<void> {
    if (attempt >= MAX_ATTEMPTS) {
      // Mark delivery as permanently failed
      await this.webhooksRepo.updateDelivery(deliveryId, {
        response_status: status,
        response_body: responseBody.substring(0, 1000),
        attempt,
        failed_at: new Date(),
      });

      // Disable endpoint after too many failures
      await this.webhooksRepo.updateEndpoint(endpointId, { is_active: false });
      return;
    }

    const nextRetryAt = new Date(Date.now() + (RETRY_DELAYS[attempt - 1] ?? 60_000));
    await this.webhooksRepo.updateDelivery(deliveryId, {
      response_status: status,
      response_body: responseBody.substring(0, 1000),
      attempt,
      failed_at: new Date(),
      next_retry_at: nextRetryAt,
    });
  }

  async getDeliveries(endpointId: string, orgId: string): Promise<Result<any[], AppError>> {
    const endpoint = await this.webhooksRepo.findEndpointById(endpointId);
    if (!endpoint || endpoint.organization_id !== orgId) {
      return err({ code: 'NOT_FOUND', message: 'Webhook endpoint not found' });
    }

    const deliveries = await this.webhooksRepo.listDeliveriesByEndpoint(endpointId);
    return ok(deliveries);
  }
}
