import { TRPCError } from '@trpc/server';
import { UpdateUserSchema, ChangePasswordSchema, DeleteAccountSchema } from '@opensaas/api-contract';

import { router } from '../trpc.init';
import { protectedProcedure } from '../procedures';
import { UsersService } from '../../modules/users/users.service';
import { MembershipsService } from '../../modules/memberships/memberships.service';
import { DataExportService } from '../../modules/users/data-export.service';

let usersService: UsersService;
let membershipsService: MembershipsService;
let dataExportService: DataExportService;

export function createUserRouter(
  users: UsersService,
  memberships: MembershipsService,
  dataExport: DataExportService,
) {
  usersService = users;
  membershipsService = memberships;
  dataExportService = dataExport;
  return userRouter;
}

function mapErrorCode(code: string): 'NOT_FOUND' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'BAD_REQUEST' {
  const map: Record<string, 'NOT_FOUND' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'BAD_REQUEST'> = {
    NOT_FOUND: 'NOT_FOUND',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    SOLE_OWNER: 'FORBIDDEN',
  };
  return map[code] || 'BAD_REQUEST';
}

export const userRouter = router({
  me: protectedProcedure.query(async ({ ctx }) => {
    const result = await usersService.findById(ctx.user.id);
    if (!result.success) {
      throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
    }
    return result.data;
  }),

  update: protectedProcedure
    .input(UpdateUserSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await usersService.update(ctx.user.id, input);
      if (!result.success) {
        throw new TRPCError({
          code: mapErrorCode(result.error.code),
          message: result.error.message,
        });
      }
      return result.data;
    }),

  changePassword: protectedProcedure
    .input(ChangePasswordSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await usersService.changePassword(
        ctx.user.id,
        input.currentPassword,
        input.newPassword,
      );
      if (!result.success) {
        throw new TRPCError({
          code: mapErrorCode(result.error.code),
          message: result.error.message,
        });
      }
      return { success: true };
    }),

  deleteAccount: protectedProcedure
    .input(DeleteAccountSchema)
    .mutation(async ({ ctx, input }) => {
      // Check sole ownership
      const ownedOrgs = await membershipsService.checkSoleOwnership(ctx.user.id);
      if (ownedOrgs.length > 0) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: `Transfer ownership of '${ownedOrgs[0]!.organizationName}' before deleting your account.`,
        });
      }

      const result = await usersService.deleteAccount(ctx.user.id, input.password);
      if (!result.success) {
        throw new TRPCError({
          code: mapErrorCode(result.error.code),
          message: result.error.message,
        });
      }
      return { success: true };
    }),

  organizations: protectedProcedure.query(async ({ ctx }) => {
    return membershipsService.listByUser(ctx.user.id);
  }),

  exportData: protectedProcedure.query(async ({ ctx }) => {
    const result = await dataExportService.exportUserData(ctx.user.id);
    if (!result.success) {
      throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
    }
    return result.data;
  }),
});
