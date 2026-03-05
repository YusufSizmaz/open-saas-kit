import { TRPCError } from '@trpc/server';
import { Kysely } from 'kysely';
import { Database } from '@opensaas/database';

import { t, middleware } from './trpc.init';

// Service reference set from main.ts
let dbInstance: Kysely<Database> | null = null;
export function setProcedureDb(db: Kysely<Database>) {
  dbInstance = db;
}

const loggingMiddleware = middleware(async ({ ctx, path, type, next }) => {
  const start = Date.now();
  const result = await next();
  const duration = Date.now() - start;

  if (result.ok) {
    console.log(`[tRPC] ${type} ${path} - ${duration}ms - OK`);
  } else {
    console.log(`[tRPC] ${type} ${path} - ${duration}ms - ERROR`);
  }

  return result;
});

const authMiddleware = middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Authentication required',
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user as { id: string; email: string },
    },
  });
});

const organizationMiddleware = middleware(async ({ ctx, next }) => {
  const orgId = ctx.req.headers['x-organization-id'] as string | undefined;

  if (!orgId) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Organization context required (x-organization-id header)',
    });
  }

  return next({
    ctx: {
      ...ctx,
      organizationId: orgId,
    },
  });
});

const membershipMiddleware = middleware(async ({ ctx, next }) => {
  if (!dbInstance || !ctx.user || !ctx.organizationId) {
    throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Server not configured' });
  }

  const membership = await dbInstance
    .selectFrom('memberships')
    .where('user_id', '=', ctx.user.id)
    .where('organization_id', '=', ctx.organizationId)
    .select(['role'])
    .executeTakeFirst();

  if (!membership) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Not a member of this organization',
    });
  }

  return next({
    ctx: {
      ...ctx,
      memberRole: membership.role,
    },
  });
});

const roleMiddleware = (allowedRoles: string[]) =>
  middleware(async ({ ctx, next }) => {
    const role = (ctx as any).memberRole as string | undefined;
    if (!role || !allowedRoles.includes(role)) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: `Requires one of: ${allowedRoles.join(', ')}`,
      });
    }
    return next({ ctx });
  });

// Base: adds logging
const baseProcedure = t.procedure.use(loggingMiddleware);

// Public: no auth required
export const publicProcedure = baseProcedure;

// Protected: requires valid JWT
export const protectedProcedure = baseProcedure.use(authMiddleware);

// Org-scoped: requires auth + org context + membership check
export const orgProcedure = protectedProcedure
  .use(organizationMiddleware)
  .use(membershipMiddleware);

// Admin-only: requires org + admin/owner role
export const adminProcedure = orgProcedure.use(roleMiddleware(['owner', 'admin']));

// Owner-only: requires org + owner role
export const ownerProcedure = orgProcedure.use(roleMiddleware(['owner']));
