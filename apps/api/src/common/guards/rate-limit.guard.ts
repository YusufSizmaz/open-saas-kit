import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import Redis from 'ioredis';
import crypto from 'node:crypto';

import { REDIS_TOKEN } from '../tokens';

interface RateLimitConfig {
  key: string;
  limit: number;
  windowMs: number;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(@Inject(REDIS_TOKEN) private readonly redis: Redis) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const config = this.buildConfig(request);

    const now = Date.now();

    // Sliding window using Redis sorted set
    const pipeline = this.redis.pipeline();
    pipeline.zremrangebyscore(config.key, 0, now - config.windowMs);
    pipeline.zadd(config.key, now, `${now}:${crypto.randomUUID()}`);
    pipeline.zcard(config.key);
    pipeline.expire(config.key, Math.ceil(config.windowMs / 1000));

    const results = await pipeline.exec();
    const currentCount = (results?.[2]?.[1] as number) ?? 0;

    // Set response headers
    const response = context.switchToHttp().getResponse();
    response.setHeader('X-RateLimit-Limit', config.limit);
    response.setHeader('X-RateLimit-Remaining', Math.max(0, config.limit - currentCount));
    response.setHeader('X-RateLimit-Reset', Math.ceil((now + config.windowMs) / 1000));

    if (currentCount > config.limit) {
      const retryAfter = Math.ceil(config.windowMs / 1000);
      response.setHeader('Retry-After', retryAfter);
      throw new HttpException(
        {
          success: false,
          error: {
            code: 'RATE_LIMITED',
            message: `Rate limit exceeded. Try again in ${retryAfter} seconds.`,
          },
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }

  private buildConfig(request: any): RateLimitConfig {
    const userId = request.user?.id;
    const ip = request.ip || request.socket?.remoteAddress || 'unknown';
    const path = request.path || request.url || '/';

    // Auth endpoints: IP-based
    if (path.includes('/auth/')) {
      return {
        key: `rl:auth:${ip}`,
        limit: 10,
        windowMs: 60_000,
      };
    }

    // Authenticated: user-based
    if (userId) {
      return {
        key: `rl:user:${userId}`,
        limit: 100,
        windowMs: 60_000,
      };
    }

    // Unauthenticated: IP-based
    return {
      key: `rl:ip:${ip}`,
      limit: 30,
      windowMs: 60_000,
    };
  }
}
