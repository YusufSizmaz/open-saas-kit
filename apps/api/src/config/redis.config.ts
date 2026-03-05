import { registerAs } from '@nestjs/config';
import { z } from 'zod';

const RedisEnvSchema = z.object({
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
});

export const redisConfig = registerAs('redis', () => {
  const env = RedisEnvSchema.parse(process.env);
  return {
    url: env.REDIS_URL,
  };
});

export type RedisConfig = ReturnType<typeof redisConfig>;
