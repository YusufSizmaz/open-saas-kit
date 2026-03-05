import { registerAs } from '@nestjs/config';
import { z } from 'zod';

const AuthEnvSchema = z.object({
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
});

export const authConfig = registerAs('auth', () => {
  const env = AuthEnvSchema.parse(process.env);
  return {
    jwtSecret: env.JWT_SECRET,
    jwtRefreshSecret: env.JWT_REFRESH_SECRET,
    accessTokenExpiry: '15m',
    refreshTokenExpiryDays: 7,
  };
});

export type AuthConfig = ReturnType<typeof authConfig>;
