import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';

import {
  appConfig,
  databaseConfig,
  authConfig,
  redisConfig,
  mailConfig,
} from './config';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './redis/redis.module';
import { HealthModule } from './health/health.module';
import { CorrelationIdMiddleware } from './common/middleware/correlation-id.middleware';
import { CacheModule } from './common/services/cache.module';
import { LoggerModule } from './common/logger/logger.module';
import { MailerModule } from './mailer/mailer.module';
import { SentryModule } from './common/sentry/sentry.module';

// Domain modules
import { AuthModule } from './modules/auth';
import { UsersModule } from './modules/users';
import { OrganizationsModule } from './modules/organizations';
import { MembershipsModule } from './modules/memberships';
import { InvitationsModule } from './modules/invitations';
import { ProjectsModule } from './modules/projects';
import { AuditLogModule } from './modules/audit-log';
import { ApiKeysModule } from './modules/api-keys';
import { BillingModule } from './modules/billing';
import { WebhooksModule } from './modules/webhooks';
import { NotificationsModule } from './modules/notifications';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      load: [appConfig, databaseConfig, authConfig, redisConfig, mailConfig],
    }),
    EventEmitterModule.forRoot(),
    LoggerModule,
    SentryModule,
    DatabaseModule,
    RedisModule,
    MailerModule,
    CacheModule,
    HealthModule,
    // Domain modules
    AuthModule,
    UsersModule,
    OrganizationsModule,
    MembershipsModule,
    InvitationsModule,
    ProjectsModule,
    AuditLogModule,
    ApiKeysModule,
    BillingModule,
    WebhooksModule,
    NotificationsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
