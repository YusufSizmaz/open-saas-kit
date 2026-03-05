import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  DOMAIN_EVENTS,
  UserCreatedEvent,
  MemberInvitedEvent,
  SecurityAccountLockedEvent,
} from '../../common/events/domain-events';
import { EmailService } from './email.service';

@Injectable()
export class NotificationListener {
  constructor(private readonly emailService: EmailService) {}

  @OnEvent(DOMAIN_EVENTS.USER_CREATED)
  async onUserCreated(event: UserCreatedEvent) {
    await this.emailService.sendWelcome({
      email: event.email,
      name: event.email.split('@')[0] ?? '',
    });
  }

  @OnEvent(DOMAIN_EVENTS.MEMBER_INVITED)
  async onMemberInvited(event: MemberInvitedEvent) {
    await this.emailService.sendInvitation({
      email: event.email,
      inviterName: event.invitedBy,
      organizationName: event.organizationId,
      inviteUrl: `${process.env['FRONTEND_URL'] || 'http://localhost:5173'}/invitations/accept?token=${event.invitationId}`,
    });
  }

  @OnEvent(DOMAIN_EVENTS.SECURITY_ACCOUNT_LOCKED)
  async onAccountLocked(event: SecurityAccountLockedEvent) {
    // The event doesn't carry email, so we'd need to look it up.
    // For now, we log — in production, inject UsersRepository to resolve email.
    console.log(`[Notification] Account locked: userId=${event.userId}, attempts=${event.attempts}`);
  }
}
