import { registerAs } from '@nestjs/config';
import { z } from 'zod';

const MailEnvSchema = z.object({
  SMTP_HOST: z.string().default('localhost'),
  SMTP_PORT: z.coerce.number().default(1025),
  SMTP_FROM: z.string().default('noreply@example.com'),
});

export const mailConfig = registerAs('mail', () => {
  const env = MailEnvSchema.parse(process.env);
  return {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    from: env.SMTP_FROM,
  };
});

export type MailConfig = ReturnType<typeof mailConfig>;
