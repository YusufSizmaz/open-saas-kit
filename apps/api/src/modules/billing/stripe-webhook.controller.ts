import { Controller, Post, Req, Res, HttpCode } from '@nestjs/common';
import { Request, Response } from 'express';

import { BillingService } from './billing.service';

@Controller('webhooks/stripe')
export class StripeWebhookController {
  constructor(private readonly billingService: BillingService) {}

  @Post()
  @HttpCode(200)
  async handleWebhook(@Req() req: Request, @Res() res: Response) {
    // In production, verify Stripe signature:
    // const sig = req.headers['stripe-signature'];
    // const event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);

    const body = req.body as { type?: string; data?: { object?: Record<string, any> } };

    if (!body?.type || !body?.data?.object) {
      return res.status(400).json({ error: 'Invalid webhook payload' });
    }

    const result = await this.billingService.handleStripeWebhook(
      body.type,
      body.data.object,
    );

    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }

    return res.json({ received: true });
  }
}
