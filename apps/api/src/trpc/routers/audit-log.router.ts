import { TRPCError } from '@trpc/server';
import { PaginationInputSchema } from '@opensaas/api-contract';

import { router } from '../trpc.init';
import { orgProcedure } from '../procedures';
import { AuditLogService } from '../../modules/audit-log/audit-log.service';
import { OrganizationsService } from '../../modules/organizations/organizations.service';

let auditLogService: AuditLogService;
let orgService: OrganizationsService;

export function createAuditLogRouter(
  auditLog: AuditLogService,
  orgs: OrganizationsService,
) {
  auditLogService = auditLog;
  orgService = orgs;
  return auditLogRouter;
}

export const auditLogRouter = router({
  list: orgProcedure
    .input(PaginationInputSchema)
    .query(async ({ ctx, input }) => {
      const orgResult = await orgService.findById(ctx.organizationId!);
      if (!orgResult.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Organization not found' });
      }

      return auditLogService.listByOrg(ctx.organizationId!, orgResult.data.plan, {
        cursor: input.cursor ?? undefined,
        limit: input.limit,
      });
    }),
});
