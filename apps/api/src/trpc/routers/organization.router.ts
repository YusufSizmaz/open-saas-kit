import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import {
  CreateOrganizationSchema,
  UpdateOrganizationSchema,
  TransferOwnershipSchema,
  DeleteOrganizationSchema,
  InviteMemberSchema,
  UpdateMemberRoleSchema,
  RemoveMemberSchema,
  PaginationInputSchema,
} from '@opensaas/api-contract';

import { router } from '../trpc.init';
import {
  protectedProcedure,
  orgProcedure,
  adminProcedure,
  ownerProcedure,
} from '../procedures';
import { OrganizationsService } from '../../modules/organizations/organizations.service';
import { MembershipsService } from '../../modules/memberships/memberships.service';
import { InvitationsService } from '../../modules/invitations/invitations.service';

let orgService: OrganizationsService;
let membershipsService: MembershipsService;
let invitationsService: InvitationsService;

export function createOrganizationRouter(
  orgs: OrganizationsService,
  memberships: MembershipsService,
  invitations: InvitationsService,
) {
  orgService = orgs;
  membershipsService = memberships;
  invitationsService = invitations;
  return organizationRouter;
}

export const organizationRouter = router({
  create: protectedProcedure
    .input(CreateOrganizationSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await orgService.create(input, ctx.user!.id);
      if (!result.success) {
        throw new TRPCError({ code: 'CONFLICT', message: result.error.message });
      }
      return result.data;
    }),

  get: orgProcedure.query(async ({ ctx }) => {
    const result = await orgService.findById(ctx.organizationId!);
    if (!result.success) {
      throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
    }
    return result.data;
  }),

  update: adminProcedure
    .input(UpdateOrganizationSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await orgService.update(ctx.organizationId!, input);
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return result.data;
    }),

  delete: ownerProcedure
    .input(DeleteOrganizationSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await orgService.delete(
        ctx.organizationId!,
        ctx.user!.id,
        input.password,
      );
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return { success: true };
    }),

  transferOwnership: ownerProcedure
    .input(TransferOwnershipSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await orgService.transferOwnership(
        ctx.organizationId!,
        ctx.user!.id,
        input.targetMemberId,
      );
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return { success: true };
    }),

  // Members
  members: orgProcedure.query(async ({ ctx }) => {
    return membershipsService.listByOrg(ctx.organizationId!);
  }),

  updateMemberRole: adminProcedure
    .input(UpdateMemberRoleSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await membershipsService.updateRole(
        input.memberId,
        input.role,
        ctx.organizationId!,
        ctx.user!.id,
      );
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return result.data;
    }),

  removeMember: adminProcedure
    .input(RemoveMemberSchema)
    .mutation(async ({ ctx, input }) => {
      const result = await membershipsService.removeMember(
        input.memberId,
        ctx.organizationId!,
        ctx.user!.id,
      );
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return { success: true };
    }),

  leave: orgProcedure.mutation(async ({ ctx }) => {
    const result = await membershipsService.leaveOrg(ctx.user!.id, ctx.organizationId!);
    if (!result.success) {
      throw new TRPCError({ code: 'FORBIDDEN', message: result.error.message });
    }
    return { success: true };
  }),

  // Invitations
  invite: adminProcedure
    .input(InviteMemberSchema)
    .mutation(async ({ ctx, input }) => {
      // Get org plan
      const orgResult = await orgService.findById(ctx.organizationId!);
      if (!orgResult.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Organization not found' });
      }

      const result = await invitationsService.invite(
        ctx.organizationId!,
        input.email,
        input.role,
        ctx.user!.id,
        orgResult.data.plan,
      );
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return result.data;
    }),

  invitations: adminProcedure.query(async ({ ctx }) => {
    return invitationsService.listByOrg(ctx.organizationId!);
  }),

  revokeInvitation: adminProcedure
    .input(z.object({ invitationId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const result = await invitationsService.revoke(
        input.invitationId,
        ctx.organizationId!,
      );
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return { success: true };
    }),
});
