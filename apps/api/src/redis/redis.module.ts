import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';

import { redisConfig, RedisConfig } from '../config';
import { REDIS_TOKEN } from '../common/tokens';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_TOKEN,
      useFactory: (config: RedisConfig) => {
        return new Redis(config.url);
      },
      inject: [redisConfig.KEY],
    },
  ],
  exports: [REDIS_TOKEN],
})
export class RedisModule {}
