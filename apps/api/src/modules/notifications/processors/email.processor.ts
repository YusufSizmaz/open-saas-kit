import { Injectable, Inject, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';

import { REDIS_TOKEN, MAILER_TOKEN } from '../../../common/tokens';
import type {
  WelcomeEmailData,
  VerifyEmailData,
  PasswordResetData,
  InvitationEmailData,
  AccountLockedData,
} from '../email.service';

@Injectable()
export class EmailProcessor implements OnModuleInit, OnModuleDestroy {
  private worker!: Worker;

  constructor(
    @Inject(REDIS_TOKEN) private readonly redis: Redis,
    @Inject(MAILER_TOKEN) private readonly mailer: any,
  ) {}

  onModuleInit() {
    this.worker = new Worker(
      'email',
      async (job: Job) => {
        switch (job.name) {
          case 'send-welcome':
            await this.handleWelcome(job.data as WelcomeEmailData);
            break;
          case 'send-verify-email':
            await this.handleVerifyEmail(job.data as VerifyEmailData);
            break;
          case 'send-password-reset':
            await this.handlePasswordReset(job.data as PasswordResetData);
            break;
          case 'send-invitation':
            await this.handleInvitation(job.data as InvitationEmailData);
            break;
          case 'send-account-locked':
            await this.handleAccountLocked(job.data as AccountLockedData);
            break;
          default:
            console.warn(`[EmailProcessor] Unknown job: ${job.name}`);
        }
      },
      {
        connection: this.redis.duplicate({ maxRetriesPerRequest: null }) as any,
        concurrency: 5,
        limiter: { max: 50, duration: 60_000 },
      },
    );

    this.worker.on('failed', (job, err) => {
      console.error(`[EmailProcessor] Job ${job?.id} failed:`, err.message);
    });
  }

  async onModuleDestroy() {
    await this.worker.close();
  }

  private async handleWelcome(data: WelcomeEmailData) {
    await this.mailer.sendMail({
      to: data.email,
      subject: 'Welcome to Open SaaS Kit',
      html: `<p>Hi ${data.name}, welcome aboard!</p>`,
    });
  }

  private async handleVerifyEmail(data: VerifyEmailData) {
    await this.mailer.sendMail({
      to: data.email,
      subject: 'Verify your email',
      html: `<p>Hi ${data.name}, please verify your email: <a href="${data.verificationUrl}">Click here</a></p>`,
    });
  }

  private async handlePasswordReset(data: PasswordResetData) {
    await this.mailer.sendMail({
      to: data.email,
      subject: 'Reset your password',
      html: `<p>Hi ${data.name}, reset your password: <a href="${data.resetUrl}">Click here</a></p>`,
    });
  }

  private async handleInvitation(data: InvitationEmailData) {
    await this.mailer.sendMail({
      to: data.email,
      subject: `You've been invited to ${data.organizationName}`,
      html: `<p>${data.inviterName} invited you to join ${data.organizationName}: <a href="${data.inviteUrl}">Accept</a></p>`,
    });
  }

  private async handleAccountLocked(data: AccountLockedData) {
    await this.mailer.sendMail({
      to: data.email,
      subject: 'Account locked',
      html: `<p>Hi ${data.name}, your account has been locked for ${data.lockDuration} due to too many failed login attempts.</p>`,
    });
  }
}
