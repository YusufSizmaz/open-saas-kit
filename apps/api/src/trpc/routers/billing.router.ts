import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { SubscribeSchema } from '@opensaas/api-contract';

import { router } from '../trpc.init';
import { orgProcedure, ownerProcedure } from '../procedures';
import { BillingService } from '../../modules/billing/billing.service';

let billingService: BillingService;

export function createBillingRouter(billing: BillingService) {
  billingService = billing;
  return billingRouter;
}

export const billingRouter = router({
  subscription: orgProcedure.query(async ({ ctx }) => {
    const result = await billingService.getSubscription(ctx.organizationId!);
    if (!result.success) {
      throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
    }
    return result.data;
  }),

  invoices: orgProcedure.query(async ({ ctx }) => {
    return billingService.getInvoices(ctx.organizationId!);
  }),

  subscribe: ownerProcedure
    .input(SubscribeSchema)
    .mutation(async ({ ctx, input }) => {
      const idempotencyKey = ctx.req.headers['x-idempotency-key'] as string | undefined;
      const result = await billingService.subscribe(
        ctx.organizationId!,
        input,
        ctx.user!.id,
        idempotencyKey,
      );
      if (!result.success) {
        const code = result.error.code === 'CONFLICT' ? 'CONFLICT' : 'BAD_REQUEST';
        throw new TRPCError({ code, message: result.error.message });
      }
      return result.data;
    }),

  cancel: ownerProcedure.mutation(async ({ ctx }) => {
    const result = await billingService.cancelSubscription(ctx.organizationId!, ctx.user!.id);
    if (!result.success) {
      throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
    }
    return result.data;
  }),
});
