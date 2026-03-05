import { registerAs } from '@nestjs/config';
import { z } from 'zod';

const AppEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  SENTRY_DSN: z.string().optional(),
});

export const appConfig = registerAs('app', () => {
  const env = AppEnvSchema.parse(process.env);
  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    frontendUrl: env.FRONTEND_URL,
    sentryDsn: env.SENTRY_DSN,
  };
});

export type AppConfig = ReturnType<typeof appConfig>;
