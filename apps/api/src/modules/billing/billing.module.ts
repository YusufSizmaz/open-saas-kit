import { Module } from '@nestjs/common';

import { BillingService } from './billing.service';
import { BillingRepository } from './billing.repository';
import { IdempotencyService } from './idempotency.service';
import { StripeWebhookController } from './stripe-webhook.controller';

@Module({
  controllers: [StripeWebhookController],
  providers: [BillingService, BillingRepository, IdempotencyService],
  exports: [BillingService],
})
export class BillingModule {}
