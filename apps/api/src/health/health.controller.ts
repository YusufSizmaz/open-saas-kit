import { Controller, Get, Inject } from '@nestjs/common';
import { Kysely } from 'kysely';
import Redis from 'ioredis';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN, REDIS_TOKEN } from '../common/tokens';

@Controller('health')
export class HealthController {
  constructor(
    @Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>,
    @Inject(REDIS_TOKEN) private readonly redis: Redis,
  ) {}

  @Get('live')
  liveness() {
    return { status: 'ok' };
  }

  @Get('ready')
  async readiness() {
    const checks: Record<string, string> = {};

    try {
      await this.db.selectFrom('users').select('id').limit(1).execute();
      checks['database'] = 'ok';
    } catch {
      checks['database'] = 'error';
    }

    try {
      await this.redis.ping();
      checks['redis'] = 'ok';
    } catch {
      checks['redis'] = 'error';
    }

    const allHealthy = Object.values(checks).every((v) => v === 'ok');

    return {
      status: allHealthy ? 'ok' : 'degraded',
      checks,
    };
  }
}
