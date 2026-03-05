import { Injectable, Inject, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Worker, Job, Queue } from 'bullmq';
import { Kysely, sql } from 'kysely';
import { Database } from '@opensaas/database';
import Redis from 'ioredis';

import { REDIS_TOKEN, DATABASE_TOKEN } from '../../../common/tokens';
import { CLEANUP_QUEUE } from '../bull.module';

@Injectable()
export class CleanupProcessor implements OnModuleInit, OnModuleDestroy {
  private worker!: Worker;

  constructor(
    @Inject(REDIS_TOKEN) private readonly redis: Redis,
    @Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>,
    @Inject(CLEANUP_QUEUE) private readonly cleanupQueue: Queue,
  ) {}

  async onModuleInit() {
    this.worker = new Worker(
      'cleanup',
      async (job: Job) => {
        switch (job.name) {
          case 'expire-invitations':
            await this.expireInvitations();
            break;
          case 'purge-expired-sessions':
            await this.purgeExpiredSessions();
            break;
          case 'purge-idempotency-keys':
            await this.purgeIdempotencyKeys();
            break;
          default:
            console.warn(`[CleanupProcessor] Unknown job: ${job.name}`);
        }
      },
      {
        connection: this.redis.duplicate({ maxRetriesPerRequest: null }) as any,
        concurrency: 1,
      },
    );

    this.worker.on('failed', (job, err) => {
      console.error(`[CleanupProcessor] Job ${job?.id} failed:`, err.message);
    });

    // Schedule recurring cleanup jobs
    await this.cleanupQueue.upsertJobScheduler('expire-invitations', { pattern: '0 * * * *' });
    await this.cleanupQueue.upsertJobScheduler('purge-expired-sessions', { pattern: '0 3 * * *' });
    await this.cleanupQueue.upsertJobScheduler('purge-idempotency-keys', { pattern: '0 4 * * *' });
  }

  async onModuleDestroy() {
    await this.worker.close();
  }

  private async expireInvitations() {
    const result = await this.db
      .updateTable('invitations')
      .set({ status: 'expired' })
      .where('status', '=', 'pending')
      .where('expires_at', '<', new Date())
      .execute();

    console.log(`[Cleanup] Expired ${result[0]?.numUpdatedRows ?? 0} invitations`);
  }

  private async purgeExpiredSessions() {
    // Sessions without activity for 30 days are considered expired
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const result = await this.db
      .deleteFrom('sessions')
      .where('last_active_at', '<', thirtyDaysAgo)
      .execute();

    console.log(`[Cleanup] Purged ${result[0]?.numDeletedRows ?? 0} expired sessions`);
  }

  private async purgeIdempotencyKeys() {
    const result = await this.db
      .deleteFrom('idempotency_keys')
      .where('expires_at', '<', new Date())
      .execute();

    console.log(`[Cleanup] Purged ${result[0]?.numDeletedRows ?? 0} expired idempotency keys`);
  }
}
