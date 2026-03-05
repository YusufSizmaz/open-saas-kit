import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { createExpressMiddleware } from '@trpc/server/adapters/express';

import { AppModule } from './app.module';
import { ResponseTransformInterceptor } from './common/interceptors/response-transform.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { appRouter } from './trpc/trpc.router';
import { createContext } from './trpc/trpc.context';

// Wire up tRPC routers with NestJS services
import { AuthService } from './modules/auth/auth.service';
import { UsersService } from './modules/users/users.service';
import { OrganizationsService } from './modules/organizations/organizations.service';
import { MembershipsService } from './modules/memberships/memberships.service';
import { InvitationsService } from './modules/invitations/invitations.service';
import { ProjectsService } from './modules/projects/projects.service';
import { ApiKeysService } from './modules/api-keys/api-keys.service';
import { BillingService } from './modules/billing/billing.service';
import { WebhooksService } from './modules/webhooks/webhooks.service';
import { DataExportService } from './modules/users/data-export.service';
import { createAuthRouter } from './trpc/routers/auth.router';
import { createUserRouter } from './trpc/routers/user.router';
import { createOrganizationRouter } from './trpc/routers/organization.router';
import { createProjectRouter } from './trpc/routers/project.router';
import { createApiKeyRouter } from './trpc/routers/api-key.router';
import { createBillingRouter } from './trpc/routers/billing.router';
import { createWebhookRouter } from './trpc/routers/webhook.router';
import { createAuditLogRouter } from './trpc/routers/audit-log.router';
import { AuditLogService } from './modules/audit-log/audit-log.service';
import { setProcedureDb } from './trpc/procedures';
import { DATABASE_TOKEN } from './common/tokens';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const port = config.get<number>('app.port', 3000);
  const frontendUrl = config.get<string>('app.frontendUrl', 'http://localhost:5173');
  const jwtSecret = config.get<string>('auth.jwtSecret')!;

  // Wire DB instance to tRPC procedures for membership checks
  setProcedureDb(app.get(DATABASE_TOKEN));

  // Wire tRPC routers to NestJS DI services
  createAuthRouter(app.get(AuthService));
  createUserRouter(
    app.get(UsersService),
    app.get(MembershipsService),
    app.get(DataExportService),
  );
  createOrganizationRouter(
    app.get(OrganizationsService),
    app.get(MembershipsService),
    app.get(InvitationsService),
  );
  createProjectRouter(app.get(ProjectsService), app.get(OrganizationsService));
  createApiKeyRouter(app.get(ApiKeysService), app.get(OrganizationsService));
  createBillingRouter(app.get(BillingService));
  createWebhookRouter(app.get(WebhooksService), app.get(OrganizationsService));
  createAuditLogRouter(app.get(AuditLogService), app.get(OrganizationsService));

  // Security
  app.use(helmet());
  app.enableCors({
    origin: frontendUrl,
    credentials: true,
  });

  // Global interceptors & filters
  app.useGlobalInterceptors(new ResponseTransformInterceptor());
  app.useGlobalFilters(new GlobalExceptionFilter());

  // tRPC middleware
  app.use(
    '/trpc',
    createExpressMiddleware({
      router: appRouter,
      createContext: ({ req, res }) => createContext({ req, res }, jwtSecret),
    }),
  );

  // Graceful shutdown
  app.enableShutdownHooks();

  await app.listen(port);
  console.log(`API running on http://localhost:${port}`);
  console.log(`tRPC endpoint: http://localhost:${port}/trpc`);
  console.log(`Health check: http://localhost:${port}/health/live`);
}

bootstrap();
