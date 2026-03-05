import { z } from 'zod';
import { TRPCError } from '@trpc/server';

import { router } from '../trpc.init';
import { orgProcedure, adminProcedure } from '../procedures';
import { WebhooksService } from '../../modules/webhooks/webhooks.service';
import { OrganizationsService } from '../../modules/organizations/organizations.service';

let webhooksService: WebhooksService;
let orgService: OrganizationsService;

export function createWebhookRouter(
  webhooks: WebhooksService,
  orgs: OrganizationsService,
) {
  webhooksService = webhooks;
  orgService = orgs;
  return webhookRouter;
}

const CreateWebhookEndpointSchema = z.object({
  url: z.string().url().max(2048),
  events: z.array(z.string().min(1)).min(1),
});

const UpdateWebhookEndpointSchema = z.object({
  id: z.string().uuid(),
  url: z.string().url().max(2048).optional(),
  events: z.array(z.string().min(1)).min(1).optional(),
  isActive: z.boolean().optional(),
});

export const webhookRouter = router({
  listEndpoints: orgProcedure.query(async ({ ctx }) => {
    return webhooksService.listEndpoints(ctx.organizationId!);
  }),

  createEndpoint: adminProcedure
    .input(CreateWebhookEndpointSchema)
    .mutation(async ({ ctx, input }) => {
      const orgResult = await orgService.findById(ctx.organizationId!);
      if (!orgResult.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Organization not found' });
      }

      const result = await webhooksService.createEndpoint(
        ctx.organizationId!,
        input,
        orgResult.data.plan,
      );
      if (!result.success) {
        throw new TRPCError({ code: 'FORBIDDEN', message: result.error.message });
      }
      return result.data;
    }),

  updateEndpoint: adminProcedure
    .input(UpdateWebhookEndpointSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, isActive, ...rest } = input;
      const result = await webhooksService.updateEndpoint(id, ctx.organizationId!, {
        ...rest,
        is_active: isActive,
      });
      if (!result.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
      }
      return result.data;
    }),

  deleteEndpoint: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const result = await webhooksService.deleteEndpoint(input.id, ctx.organizationId!);
      if (!result.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
      }
      return { success: true };
    }),

  deliveries: orgProcedure
    .input(z.object({ endpointId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const result = await webhooksService.getDeliveries(input.endpointId, ctx.organizationId!);
      if (!result.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
      }
      return result.data;
    }),
});
