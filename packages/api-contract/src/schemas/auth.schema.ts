import { z } from 'zod';

export const RegisterSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(100),
  password: z.string().min(8).max(128),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  totpCode: z.string().length(6).optional(),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const ResetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8).max(128),
});

export const VerifyEmailSchema = z.object({
  token: z.string(),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string(),
});

export const Enable2FASchema = z.object({
  totpCode: z.string().length(6),
});

export const Disable2FASchema = z.object({
  password: z.string(),
  totpCode: z.string().length(6),
});

export const AuthTokensResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
export type VerifyEmailInput = z.infer<typeof VerifyEmailSchema>;
export type RefreshTokenInput = z.infer<typeof RefreshTokenSchema>;
export type Enable2FAInput = z.infer<typeof Enable2FASchema>;
export type Disable2FAInput = z.infer<typeof Disable2FASchema>;
export type AuthTokensResponse = z.infer<typeof AuthTokensResponseSchema>;
