import { Module, Global, Inject, OnModuleDestroy } from '@nestjs/common';
import { Queue, Worker, type ConnectionOptions } from 'bullmq';
import Redis from 'ioredis';

import { REDIS_TOKEN } from '../../common/tokens';

export const EMAIL_QUEUE = Symbol('EMAIL_QUEUE');
export const CLEANUP_QUEUE = Symbol('CLEANUP_QUEUE');

@Global()
@Module({
  providers: [
    {
      provide: EMAIL_QUEUE,
      useFactory: (redis: Redis) => {
        return new Queue('email', {
          connection: redis.duplicate() as unknown as ConnectionOptions,
          defaultJobOptions: {
            removeOnComplete: 100,
            removeOnFail: 500,
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
          },
        });
      },
      inject: [REDIS_TOKEN],
    },
    {
      provide: CLEANUP_QUEUE,
      useFactory: (redis: Redis) => {
        return new Queue('cleanup', {
          connection: redis.duplicate() as unknown as ConnectionOptions,
          defaultJobOptions: {
            removeOnComplete: 50,
            removeOnFail: 100,
            attempts: 2,
            backoff: { type: 'exponential', delay: 10000 },
          },
        });
      },
      inject: [REDIS_TOKEN],
    },
  ],
  exports: [EMAIL_QUEUE, CLEANUP_QUEUE],
})
export class BullModule implements OnModuleDestroy {
  constructor(
    @Inject(EMAIL_QUEUE) private readonly emailQueue: Queue,
    @Inject(CLEANUP_QUEUE) private readonly cleanupQueue: Queue,
  ) {}

  async onModuleDestroy() {
    await this.emailQueue.close();
    await this.cleanupQueue.close();
  }
}
