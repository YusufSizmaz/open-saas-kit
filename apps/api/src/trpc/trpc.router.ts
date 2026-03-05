import { router } from './trpc.init';
import { publicProcedure } from './procedures';
import { authRouter } from './routers/auth.router';
import { userRouter } from './routers/user.router';
import { organizationRouter } from './routers/organization.router';
import { projectRouter } from './routers/project.router';
import { apiKeyRouter } from './routers/api-key.router';
import { billingRouter } from './routers/billing.router';
import { webhookRouter } from './routers/webhook.router';
import { auditLogRouter } from './routers/audit-log.router';

export const appRouter = router({
  health: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date() };
  }),
  auth: authRouter,
  user: userRouter,
  organization: organizationRouter,
  project: projectRouter,
  apiKey: apiKeyRouter,
  billing: billingRouter,
  webhook: webhookRouter,
  auditLog: auditLogRouter,
});

export type AppRouter = typeof appRouter;
