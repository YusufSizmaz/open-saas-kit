import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { CreateApiKeySchema } from '@opensaas/api-contract';

import { router } from '../trpc.init';
import { orgProcedure, adminProcedure } from '../procedures';
import { ApiKeysService } from '../../modules/api-keys/api-keys.service';
import { OrganizationsService } from '../../modules/organizations/organizations.service';

let apiKeysService: ApiKeysService;
let orgService: OrganizationsService;

export function createApiKeyRouter(
  apiKeys: ApiKeysService,
  orgs: OrganizationsService,
) {
  apiKeysService = apiKeys;
  orgService = orgs;
  return apiKeyRouter;
}

export const apiKeyRouter = router({
  list: orgProcedure.query(async ({ ctx }) => {
    return apiKeysService.list(ctx.organizationId!);
  }),

  create: adminProcedure
    .input(CreateApiKeySchema)
    .mutation(async ({ ctx, input }) => {
      const orgResult = await orgService.findById(ctx.organizationId!);
      if (!orgResult.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Organization not found' });
      }

      const result = await apiKeysService.create(
        ctx.organizationId!,
        input,
        ctx.user!.id,
        orgResult.data.plan,
      );
      if (!result.success) {
        throw new TRPCError({ code: 'FORBIDDEN', message: result.error.message });
      }
      return result.data;
    }),

  revoke: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const result = await apiKeysService.revoke(input.id, ctx.organizationId!, ctx.user!.id);
      if (!result.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
      }
      return { success: true };
    }),
});
