import { Module, Global, OnModuleInit, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Global()
@Module({})
export class SentryModule implements OnModuleInit {
  constructor(@Inject(ConfigService) private readonly config: ConfigService) {}

  async onModuleInit() {
    const dsn = this.config.get<string>('app.sentryDsn');
    if (!dsn) return;

    // Sentry is an optional dependency. Install @sentry/node to enable.
    // The try/catch handles cases where it's not installed.
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Sentry = require('@sentry/node');

      Sentry.init({
        dsn,
        environment: this.config.get<string>('app.nodeEnv', 'development'),
        tracesSampleRate: this.config.get<string>('app.nodeEnv') === 'production' ? 0.1 : 1.0,
      });

      console.log('[Sentry] Initialized successfully');
    } catch {
      console.log('[Sentry] @sentry/node not installed, skipping initialization');
    }
  }
}
