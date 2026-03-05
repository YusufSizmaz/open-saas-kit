import { Injectable, Inject } from '@nestjs/common';
import { Queue } from 'bullmq';

import { EMAIL_QUEUE } from './bull.module';

export interface WelcomeEmailData {
  email: string;
  name: string;
}

export interface VerifyEmailData {
  email: string;
  name: string;
  verificationUrl: string;
}

export interface PasswordResetData {
  email: string;
  name: string;
  resetUrl: string;
}

export interface InvitationEmailData {
  email: string;
  inviterName: string;
  organizationName: string;
  inviteUrl: string;
}

export interface AccountLockedData {
  email: string;
  name: string;
  lockDuration: string;
}

@Injectable()
export class EmailService {
  constructor(@Inject(EMAIL_QUEUE) private readonly emailQueue: Queue) {}

  async sendWelcome(data: WelcomeEmailData) {
    await this.emailQueue.add('send-welcome', data, { priority: 2 });
  }

  async sendVerifyEmail(data: VerifyEmailData) {
    await this.emailQueue.add('send-verify-email', data, { priority: 1 });
  }

  async sendPasswordReset(data: PasswordResetData) {
    await this.emailQueue.add('send-password-reset', data, { priority: 1 });
  }

  async sendInvitation(data: InvitationEmailData) {
    await this.emailQueue.add('send-invitation', data, { priority: 2 });
  }

  async sendAccountLocked(data: AccountLockedData) {
    await this.emailQueue.add('send-account-locked', data, { priority: 1 });
  }
}
