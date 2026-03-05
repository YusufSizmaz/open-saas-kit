import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import {
  RegisterSchema,
  LoginSchema,
  RefreshTokenSchema,
  Enable2FASchema,
  Disable2FASchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  VerifyEmailSchema,
} from '@opensaas/api-contract';

import { router } from '../trpc.init';
import { publicProcedure, protectedProcedure } from '../procedures';
import { AuthService } from '../../modules/auth/auth.service';

let authService: AuthService;

export function createAuthRouter(service: AuthService) {
  authService = service;
  return authRouter;
}

export const authRouter = router({
  register: publicProcedure.input(RegisterSchema).mutation(async ({ ctx, input }) => {
    const ipAddress = ctx.req.ip || ctx.req.socket.remoteAddress || '0.0.0.0';
    const userAgent = ctx.req.headers['user-agent'] || '';
    const result = await authService.register(input, ipAddress, userAgent);

    if (!result.success) {
      throw new TRPCError({
        code: result.error.code === 'CONFLICT' ? 'CONFLICT' : 'BAD_REQUEST',
        message: result.error.message,
      });
    }

    return result.data;
  }),

  login: publicProcedure.input(LoginSchema).mutation(async ({ ctx, input }) => {
    const ipAddress = ctx.req.ip || ctx.req.socket.remoteAddress || '0.0.0.0';
    const userAgent = ctx.req.headers['user-agent'] || '';
    const result = await authService.login(input, ipAddress, userAgent);

    if (!result.success) {
      const code =
        result.error.code === 'RATE_LIMITED' ? 'TOO_MANY_REQUESTS' : 'UNAUTHORIZED';
      throw new TRPCError({ code, message: result.error.message });
    }

    return result.data;
  }),

  refresh: publicProcedure.input(RefreshTokenSchema).mutation(async ({ input }) => {
    const result = await authService.refreshTokens(input.refreshToken);

    if (!result.success) {
      throw new TRPCError({ code: 'UNAUTHORIZED', message: result.error.message });
    }

    return result.data;
  }),

  logout: protectedProcedure.mutation(async ({ ctx }) => {
    if (ctx.sessionId) {
      await authService.logout(ctx.sessionId);
    }
    return { success: true };
  }),

  logoutAll: protectedProcedure.mutation(async ({ ctx }) => {
    await authService.logoutAll(ctx.user.id);
    return { success: true };
  }),

  // Email verification
  requestEmailVerification: protectedProcedure.mutation(async ({ ctx }) => {
    const result = await authService.requestEmailVerification(ctx.user.id);
    if (!result.success) {
      throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
    }
    return { success: true };
  }),

  verifyEmail: publicProcedure
    .input(VerifyEmailSchema)
    .mutation(async ({ input }) => {
      const result = await authService.verifyEmail(input.token);
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return { success: true };
    }),

  // Password reset
  forgotPassword: publicProcedure
    .input(ForgotPasswordSchema)
    .mutation(async ({ input }) => {
      await authService.forgotPassword(input.email);
      // Always return success to prevent email enumeration
      return { success: true };
    }),

  resetPassword: publicProcedure
    .input(ResetPasswordSchema)
    .mutation(async ({ input }) => {
      const result = await authService.resetPassword(input.token, input.password);
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return { success: true };
    }),

  // 2FA
  generateTotpSecret: protectedProcedure.mutation(async ({ ctx }) => {
    const result = await authService.generateTotpSecret(ctx.user.id);
    if (!result.success) {
      throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
    }
    return result.data;
  }),

  enableTwoFactor: protectedProcedure
    .input(Enable2FASchema)
    .mutation(async ({ ctx, input }) => {
      const result = await authService.enableTwoFactor(ctx.user.id, input.totpCode);
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return result.data;
    }),

  disableTwoFactor: protectedProcedure
    .input(Disable2FASchema)
    .mutation(async ({ ctx, input }) => {
      const result = await authService.disableTwoFactor(
        ctx.user.id,
        input.password,
        input.totpCode,
      );
      if (!result.success) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: result.error.message });
      }
      return { success: true };
    }),

  // Sessions
  sessions: protectedProcedure.query(async ({ ctx }) => {
    const sessions = await authService.listSessions(ctx.user.id);
    return sessions.map((s) => ({
      ...s,
      isCurrent: s.id === ctx.sessionId,
    }));
  }),

  revokeSession: protectedProcedure
    .input(z.object({ sessionId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      if (input.sessionId === ctx.sessionId) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Use logout to end current session',
        });
      }
      const result = await authService.revokeSession(input.sessionId, ctx.user.id);
      if (!result.success) {
        throw new TRPCError({ code: 'NOT_FOUND', message: result.error.message });
      }
      return { success: true };
    }),

  revokeAllOtherSessions: protectedProcedure.mutation(async ({ ctx }) => {
    if (ctx.sessionId) {
      await authService.revokeAllOtherSessions(ctx.user.id, ctx.sessionId);
    }
    return { success: true };
  }),
});
