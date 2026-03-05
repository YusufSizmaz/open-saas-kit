import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import {
  CreateProjectSchema,
  UpdateProjectSchema,
  PaginationInputSchema,
} from '@opensaas/api-contract';

import { router } from '../trpc.init';
import { orgProcedure, adminProcedure } from '../procedures';
import { ProjectsService } from '../../modules/projects/projects.service';
import { OrganizationsService } from '../../modules/organizations/organizations.service';

let projectsService: ProjectsService;
let orgService: OrganizationsService;

export function createProjectRouter(
  projects: ProjectsService,
  orgs: OrganizationsService,
) {
  projectsService = projects;
  orgService = orgs;
  return projectRouter;
}

export const projectRouter = router({
  list: orgProcedure
    .input(PaginationInputSchema)
    .query(async ({ ctx, input }) => {
      return projectsService.list(ctx.organizationId!, input);
    }),

  get: orgProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      const result = await projectsService.findById(input.id);
      if (!result.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
      }
      return result.data;
    }),

  create: orgProcedure
    .input(CreateProjectSchema)
    .mutation(async ({ ctx, input }) => {
      const orgResult = await orgService.findById(ctx.organizationId!);
      if (!orgResult.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Organization not found' });
      }

      const result = await projectsService.create(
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

  update: orgProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        data: UpdateProjectSchema,
      }),
    )
    .mutation(async ({ input }) => {
      const result = await projectsService.update(input.id, input.data);
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return result.data;
    }),

  archive: orgProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      const result = await projectsService.archive(input.id);
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return result.data;
    }),

  delete: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const result = await projectsService.delete(input.id, ctx.user!.id);
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return { success: true };
    }),
});
