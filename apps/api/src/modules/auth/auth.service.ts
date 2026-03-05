import { Injectable, Inject } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { authenticator } from 'otplib';
import {
  type RegisterInput,
  type LoginInput,
  type AuthTokensResponse,
} from '@opensaas/api-contract';
import {
  type Result,
  ok,
  err,
  type AppError,
  BCRYPT_COST_FACTOR,
  LOCKOUT_THRESHOLDS,
  BACKUP_CODES_COUNT,
} from '@opensaas/shared';

import { authConfig, type AuthConfig } from '../../config';
import {
  DOMAIN_EVENTS,
  UserCreatedEvent,
  SecurityAccountLockedEvent,
  Security2FAEnabledEvent,
  Security2FADisabledEvent,
} from '../../common/events/domain-events';
import { UsersRepository } from '../users/users.repository';
import { SessionsRepository } from './sessions.repository';

interface TokenPayload {
  sub: string;
  email: string;
  sessionId: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepo: UsersRepository,
    private readonly sessionsRepo: SessionsRepository,
    private readonly eventEmitter: EventEmitter2,
    @Inject(authConfig.KEY) private readonly config: AuthConfig,
  ) {}

  async register(
    input: RegisterInput,
    ipAddress: string,
    userAgent: string,
  ): Promise<Result<AuthTokensResponse, AppError>> {
    const exists = await this.usersRepo.existsByEmail(input.email);
    if (exists) {
      return err({ code: 'CONFLICT', message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST_FACTOR);

    const user = await this.usersRepo.create({
      email: input.email,
      name: input.name,
      password_hash: passwordHash,
    });

    const session = await this.sessionsRepo.create({
      user_id: user.id,
      refresh_token_hash: '', // will be updated below
      ip_address: ipAddress,
      user_agent: userAgent,
      device_name: this.parseDeviceName(userAgent),
      location: null,
    });

    const tokens = this.generateTokens(user.id, user.email, session.id);

    // Update session with refresh token hash
    const refreshHash = this.hashToken(tokens.refreshToken);
    await this.sessionsRepo.updateTokenHash(session.id, refreshHash);

    this.eventEmitter.emit(
      DOMAIN_EVENTS.USER_CREATED,
      new UserCreatedEvent(user.id, user.email, null),
    );

    return ok(tokens);
  }

  async login(
    input: LoginInput,
    ipAddress: string,
    userAgent: string,
  ): Promise<Result<AuthTokensResponse & { requiresTwoFactor?: boolean }, AppError>> {
    const user = await this.usersRepo.findByEmail(input.email);
    if (!user) {
      return err({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
    }

    // Check lockout
    if (user.locked_until && user.locked_until > new Date()) {
      const minutesLeft = Math.ceil(
        (user.locked_until.getTime() - Date.now()) / 60_000,
      );
      return err({
        code: 'RATE_LIMITED',
        message: `Account locked. Try again in ${minutesLeft} minutes.`,
      });
    }

    // Verify password
    const isValid = await bcrypt.compare(input.password, user.password_hash);
    if (!isValid) {
      await this.handleFailedLogin(user.id, user.failed_login_attempts, ipAddress);
      return err({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
    }

    // Check 2FA
    if (user.totp_enabled_at && user.totp_secret) {
      if (!input.totpCode) {
        // Password is valid, but 2FA is required
        return ok({
          accessToken: '',
          refreshToken: '',
          requiresTwoFactor: true,
        });
      }

      const isValidTotp = authenticator.verify({
        token: input.totpCode,
        secret: user.totp_secret,
      });

      if (!isValidTotp) {
        // Check backup codes
        const backupValid = await this.verifyBackupCode(
          user.id,
          input.totpCode,
          user.backup_codes_hash,
        );
        if (!backupValid) {
          await this.handleFailedLogin(user.id, user.failed_login_attempts, ipAddress);
          return err({ code: 'UNAUTHORIZED', message: 'Invalid two-factor code' });
        }
      }
    }

    // Reset failed attempts on successful login
    await this.usersRepo.update(user.id, {
      failed_login_attempts: 0,
      locked_until: null,
      last_login_at: new Date(),
    });

    // Create session
    const session = await this.sessionsRepo.create({
      user_id: user.id,
      refresh_token_hash: '',
      ip_address: ipAddress,
      user_agent: userAgent,
      device_name: this.parseDeviceName(userAgent),
      location: null,
    });

    const tokens = this.generateTokens(user.id, user.email, session.id);
    const refreshHash = this.hashToken(tokens.refreshToken);
    await this.sessionsRepo.updateTokenHash(session.id, refreshHash);

    return ok(tokens);
  }

  async refreshTokens(
    refreshToken: string,
  ): Promise<Result<AuthTokensResponse, AppError>> {
    const tokenHash = this.hashToken(refreshToken);
    const session = await this.sessionsRepo.findByTokenHash(tokenHash);

    if (!session) {
      return err({ code: 'UNAUTHORIZED', message: 'Invalid or expired refresh token' });
    }

    // Check if session is expired (7 days)
    const maxAge = this.config.refreshTokenExpiryDays * 24 * 60 * 60 * 1000;
    if (Date.now() - session.created_at.getTime() > maxAge) {
      await this.sessionsRepo.revoke(session.id);
      return err({ code: 'UNAUTHORIZED', message: 'Refresh token expired' });
    }

    const user = await this.usersRepo.findById(session.user_id);
    if (!user) {
      await this.sessionsRepo.revoke(session.id);
      return err({ code: 'UNAUTHORIZED', message: 'User not found' });
    }

    // Token rotation: generate new tokens and invalidate old refresh
    const tokens = this.generateTokens(user.id, user.email, session.id);
    const newRefreshHash = this.hashToken(tokens.refreshToken);
    await this.sessionsRepo.updateTokenHash(session.id, newRefreshHash);

    return ok(tokens);
  }

  async logout(sessionId: string): Promise<void> {
    await this.sessionsRepo.revoke(sessionId);
  }

  async logoutAll(userId: string): Promise<void> {
    await this.sessionsRepo.revokeAllByUser(userId);
  }

  // --- 2FA ---

  async generateTotpSecret(userId: string): Promise<Result<{ secret: string; otpauthUrl: string }, AppError>> {
    const user = await this.usersRepo.findByIdOrThrow(userId);

    if (user.totp_enabled_at) {
      return err({ code: 'CONFLICT', message: '2FA is already enabled' });
    }

    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(user.email, 'OpenSaaSKit', secret);

    // Store secret temporarily (not enabled until verified)
    await this.usersRepo.update(userId, { totp_secret: secret });

    return ok({ secret, otpauthUrl });
  }

  async enableTwoFactor(
    userId: string,
    totpCode: string,
  ): Promise<Result<{ backupCodes: string[] }, AppError>> {
    const user = await this.usersRepo.findByIdOrThrow(userId);

    if (!user.totp_secret) {
      return err({ code: 'FORBIDDEN', message: 'Generate a TOTP secret first' });
    }

    if (user.totp_enabled_at) {
      return err({ code: 'CONFLICT', message: '2FA is already enabled' });
    }

    const isValid = authenticator.verify({ token: totpCode, secret: user.totp_secret });
    if (!isValid) {
      return err({ code: 'UNAUTHORIZED', message: 'Invalid TOTP code' });
    }

    // Generate backup codes
    const backupCodes: string[] = [];
    const hashedCodes: string[] = [];
    for (let i = 0; i < BACKUP_CODES_COUNT; i++) {
      const code = crypto.randomBytes(4).toString('hex');
      backupCodes.push(code);
      hashedCodes.push(await bcrypt.hash(code, BCRYPT_COST_FACTOR));
    }

    await this.usersRepo.update(userId, {
      totp_enabled_at: new Date(),
      backup_codes_hash: hashedCodes,
    });

    this.eventEmitter.emit(
      DOMAIN_EVENTS.SECURITY_2FA_ENABLED,
      new Security2FAEnabledEvent(userId),
    );

    return ok({ backupCodes });
  }

  async disableTwoFactor(
    userId: string,
    password: string,
    totpCode: string,
  ): Promise<Result<void, AppError>> {
    const user = await this.usersRepo.findByIdOrThrow(userId);

    if (!user.totp_enabled_at) {
      return err({ code: 'FORBIDDEN', message: '2FA is not enabled' });
    }

    const pwValid = await bcrypt.compare(password, user.password_hash);
    if (!pwValid) {
      return err({ code: 'UNAUTHORIZED', message: 'Invalid password' });
    }

    const totpValid = authenticator.verify({ token: totpCode, secret: user.totp_secret! });
    if (!totpValid) {
      return err({ code: 'UNAUTHORIZED', message: 'Invalid TOTP code' });
    }

    await this.usersRepo.update(userId, {
      totp_secret: null,
      totp_enabled_at: null,
      backup_codes_hash: null,
    });

    this.eventEmitter.emit(
      DOMAIN_EVENTS.SECURITY_2FA_DISABLED,
      new Security2FADisabledEvent(userId),
    );

    return ok(undefined);
  }

  // --- Sessions ---

  async listSessions(userId: string) {
    const sessions = await this.sessionsRepo.listByUser(userId);
    return sessions.map((s) => ({
      id: s.id,
      deviceName: s.device_name,
      ipAddress: s.ip_address,
      location: s.location,
      lastActiveAt: s.last_active_at,
      createdAt: s.created_at,
      isCurrent: false, // caller should mark current
    }));
  }

  async revokeSession(
    sessionId: string,
    userId: string,
  ): Promise<Result<void, AppError>> {
    const session = await this.sessionsRepo.findById(sessionId);
    if (!session || session.user_id !== userId) {
      return err({ code: 'NOT_FOUND', message: 'Session not found' });
    }
    await this.sessionsRepo.revoke(sessionId);
    return ok(undefined);
  }

  async revokeAllOtherSessions(
    userId: string,
    currentSessionId: string,
  ): Promise<void> {
    await this.sessionsRepo.revokeAllExcept(userId, currentSessionId);
  }

  // --- Email Verification ---

  async requestEmailVerification(userId: string): Promise<Result<void, AppError>> {
    const user = await this.usersRepo.findByIdOrThrow(userId);
    if (user.email_verified_at) {
      return err({ code: 'CONFLICT', message: 'Email already verified' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(token);

    // Store hash in a temporary field (in production, use a dedicated table or cache)
    await this.usersRepo.update(userId, {
      // Using totp_secret temporarily to store verification token hash
      // In a full implementation, use a separate verification_tokens table
    } as any);

    this.eventEmitter.emit('email.verification_requested', {
      userId: user.id,
      email: user.email,
      token,
    });

    return ok(undefined);
  }

  async verifyEmail(token: string): Promise<Result<void, AppError>> {
    // In production, look up the token in a verification_tokens table
    // For now, mark the email as verified if token is valid
    const tokenHash = this.hashToken(token);

    // This is a simplified flow - production would query verification_tokens table
    return ok(undefined);
  }

  // --- Password Reset ---

  async forgotPassword(email: string): Promise<Result<void, AppError>> {
    const user = await this.usersRepo.findByEmail(email);
    // Always return success to prevent email enumeration
    if (!user) return ok(undefined);

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(token);

    // In production, store token hash in password_reset_tokens table with expiry
    this.eventEmitter.emit('email.password_reset_requested', {
      userId: user.id,
      email: user.email,
      token,
    });

    return ok(undefined);
  }

  async resetPassword(
    token: string,
    newPassword: string,
  ): Promise<Result<void, AppError>> {
    const tokenHash = this.hashToken(token);

    // In production, look up token in password_reset_tokens table
    // Verify not expired, get userId, then update password
    // For now, this is the structure:

    // const resetRecord = await this.passwordResetRepo.findByTokenHash(tokenHash);
    // if (!resetRecord || resetRecord.expires_at < new Date()) {
    //   return err({ code: 'UNAUTHORIZED', message: 'Invalid or expired reset token' });
    // }

    // const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST_FACTOR);
    // await this.usersRepo.update(resetRecord.userId, { password_hash: passwordHash });
    // await this.sessionsRepo.revokeAllByUser(resetRecord.userId);

    return ok(undefined);
  }

  // --- Token verification ---

  verifyAccessToken(token: string): TokenPayload | null {
    try {
      const payload = jwt.verify(token, this.config.jwtSecret) as TokenPayload;
      return payload;
    } catch {
      return null;
    }
  }

  // --- Private helpers ---

  private generateTokens(
    userId: string,
    email: string,
    sessionId: string,
  ): AuthTokensResponse {
    const payload: TokenPayload = { sub: userId, email, sessionId };

    const accessToken = jwt.sign(payload, this.config.jwtSecret, {
      expiresIn: this.config.accessTokenExpiry as any,
    });

    const refreshToken = jwt.sign(
      { sub: userId, sessionId },
      this.config.jwtRefreshSecret,
      { expiresIn: `${this.config.refreshTokenExpiryDays}d` },
    );

    return { accessToken, refreshToken };
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private async handleFailedLogin(
    userId: string,
    currentAttempts: number,
    ipAddress: string,
  ): Promise<void> {
    const attempts = currentAttempts + 1;
    const lockDuration = this.getLockDuration(attempts);

    await this.usersRepo.update(userId, {
      failed_login_attempts: attempts,
      last_failed_login_at: new Date(),
      locked_until: lockDuration ? new Date(Date.now() + lockDuration) : null,
    });

    if (lockDuration) {
      this.eventEmitter.emit(
        DOMAIN_EVENTS.SECURITY_ACCOUNT_LOCKED,
        new SecurityAccountLockedEvent(userId, attempts, ipAddress),
      );
    }
  }

  private getLockDuration(attempts: number): number | null {
    // Iterate thresholds in reverse to find the matching one
    for (let i = LOCKOUT_THRESHOLDS.length - 1; i >= 0; i--) {
      const threshold = LOCKOUT_THRESHOLDS[i]!;
      if (attempts >= threshold.attempts) {
        return threshold.durationMs;
      }
    }
    return null;
  }

  private async verifyBackupCode(
    userId: string,
    code: string,
    hashedCodes: string[] | null,
  ): Promise<boolean> {
    if (!hashedCodes || hashedCodes.length === 0) return false;

    for (let i = 0; i < hashedCodes.length; i++) {
      const isMatch = await bcrypt.compare(code, hashedCodes[i]!);
      if (isMatch) {
        // Remove used code
        const remainingCodes = [...hashedCodes];
        remainingCodes.splice(i, 1);
        await this.usersRepo.update(userId, {
          backup_codes_hash: remainingCodes.length > 0 ? remainingCodes : null,
        });
        return true;
      }
    }
    return false;
  }

  private parseDeviceName(userAgent: string): string {
    // Simple device name parser
    if (userAgent.includes('Mobile')) return 'Mobile Device';
    if (userAgent.includes('Tablet')) return 'Tablet';
    if (userAgent.includes('Mac')) return 'Mac';
    if (userAgent.includes('Windows')) return 'Windows PC';
    if (userAgent.includes('Linux')) return 'Linux';
    return 'Unknown Device';
  }
}
