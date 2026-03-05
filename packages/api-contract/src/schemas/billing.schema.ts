import { z } from 'zod';

export const SubscribeSchema = z.object({
  plan: z.enum(['pro', 'enterprise']),
});

export const SubscriptionResponseSchema = z.object({
  id: z.string().uuid(),
  plan: z.string(),
  status: z.string(),
  currentPeriodStart: z.date(),
  currentPeriodEnd: z.date(),
  canceledAt: z.date().nullable(),
});

export const InvoiceResponseSchema = z.object({
  id: z.string().uuid(),
  amountCents: z.number(),
  currency: z.string(),
  status: z.string(),
  periodStart: z.date(),
  periodEnd: z.date(),
  paidAt: z.date().nullable(),
  hostedInvoiceUrl: z.string().nullable(),
});

export type SubscribeInput = z.infer<typeof SubscribeSchema>;
export type SubscriptionResponse = z.infer<typeof SubscriptionResponseSchema>;
export type InvoiceResponse = z.infer<typeof InvoiceResponseSchema>;
