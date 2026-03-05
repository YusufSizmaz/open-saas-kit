import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AuditAction } from '@opensaas/shared';

import { DOMAIN_EVENTS } from '../../common/events/domain-events';
import { AuditLogService } from './audit-log.service';

@Injectable()
export class AuditLogListener {
  constructor(private readonly auditLogService: AuditLogService) {}

  @OnEvent(DOMAIN_EVENTS.USER_CREATED)
  async onUserCreated(event: { userId: string; email: string; organizationId: string | null }) {
    await this.auditLogService.record({
      action: AuditAction.USER_CREATED,
      actor_id: event.userId,
      entity_type: 'user',
      entity_id: event.userId,
      organization_id: event.organizationId,
      metadata: { email: event.email },
    });
  }

  @OnEvent(DOMAIN_EVENTS.ORG_CREATED)
  async onOrgCreated(event: { organizationId: string; ownerId: string }) {
    await this.auditLogService.record({
      action: AuditAction.ORG_CREATED,
      actor_id: event.ownerId,
      entity_type: 'organization',
      entity_id: event.organizationId,
      organization_id: event.organizationId,
    });
  }

  @OnEvent(DOMAIN_EVENTS.MEMBER_INVITED)
  async onMemberInvited(event: {
    invitationId: string;
    organizationId: string;
    email: string;
    role: string;
    invitedBy: string;
  }) {
    await this.auditLogService.record({
      action: AuditAction.MEMBER_INVITED,
      actor_id: event.invitedBy,
      entity_type: 'invitation',
      entity_id: event.invitationId,
      organization_id: event.organizationId,
      metadata: { email: event.email, role: event.role },
    });
  }

  @OnEvent(DOMAIN_EVENTS.MEMBER_ACCEPTED)
  async onMemberAccepted(event: {
    membershipId: string;
    organizationId: string;
    userId: string;
  }) {
    await this.auditLogService.record({
      action: AuditAction.MEMBER_ACCEPTED,
      actor_id: event.userId,
      entity_type: 'membership',
      entity_id: event.membershipId,
      organization_id: event.organizationId,
    });
  }

  @OnEvent(DOMAIN_EVENTS.MEMBER_REMOVED)
  async onMemberRemoved(event: {
    membershipId: string;
    organizationId: string;
    userId: string;
    removedBy: string;
  }) {
    await this.auditLogService.record({
      action: AuditAction.MEMBER_REMOVED,
      actor_id: event.removedBy,
      entity_type: 'membership',
      entity_id: event.membershipId,
      organization_id: event.organizationId,
      metadata: { removedUserId: event.userId },
    });
  }

  @OnEvent(DOMAIN_EVENTS.SECURITY_ACCOUNT_LOCKED)
  async onAccountLocked(event: { userId: string; attempts: number; ipAddress: string }) {
    await this.auditLogService.record({
      action: AuditAction.SECURITY_ACCOUNT_LOCKED,
      actor_id: event.userId,
      entity_type: 'user',
      entity_id: event.userId,
      ip_address: event.ipAddress,
      metadata: { attempts: event.attempts },
    });
  }

  @OnEvent(DOMAIN_EVENTS.SECURITY_2FA_ENABLED)
  async on2FAEnabled(event: { userId: string }) {
    await this.auditLogService.record({
      action: AuditAction.SECURITY_2FA_ENABLED,
      actor_id: event.userId,
      entity_type: 'user',
      entity_id: event.userId,
    });
  }

  @OnEvent(DOMAIN_EVENTS.SECURITY_2FA_DISABLED)
  async on2FADisabled(event: { userId: string }) {
    await this.auditLogService.record({
      action: AuditAction.SECURITY_2FA_DISABLED,
      actor_id: event.userId,
      entity_type: 'user',
      entity_id: event.userId,
    });
  }

  @OnEvent(DOMAIN_EVENTS.API_KEY_CREATED)
  async onApiKeyCreated(event: {
    apiKeyId: string;
    organizationId: string;
    createdBy: string;
  }) {
    await this.auditLogService.record({
      action: AuditAction.API_KEY_CREATED,
      actor_id: event.createdBy,
      entity_type: 'api_key',
      entity_id: event.apiKeyId,
      organization_id: event.organizationId,
    });
  }

  @OnEvent(DOMAIN_EVENTS.API_KEY_REVOKED)
  async onApiKeyRevoked(event: {
    apiKeyId: string;
    organizationId: string;
    revokedBy: string;
  }) {
    await this.auditLogService.record({
      action: AuditAction.API_KEY_REVOKED,
      actor_id: event.revokedBy,
      entity_type: 'api_key',
      entity_id: event.apiKeyId,
      organization_id: event.organizationId,
    });
  }

  @OnEvent(DOMAIN_EVENTS.SUBSCRIPTION_CHANGED)
  async onSubscriptionChanged(event: {
    organizationId: string;
    oldPlan: string;
    newPlan: string;
  }) {
    await this.auditLogService.record({
      action: AuditAction.SUBSCRIPTION_CHANGED,
      entity_type: 'subscription',
      entity_id: event.organizationId,
      organization_id: event.organizationId,
      metadata: { oldPlan: event.oldPlan, newPlan: event.newPlan },
    });
  }

  @OnEvent(DOMAIN_EVENTS.ORG_OWNERSHIP_TRANSFERRED)
  async onOwnershipTransferred(event: {
    organizationId: string;
    previousOwnerId: string;
    newOwnerId: string;
  }) {
    await this.auditLogService.record({
      action: AuditAction.ORG_OWNERSHIP_TRANSFERRED,
      actor_id: event.previousOwnerId,
      entity_type: 'organization',
      entity_id: event.organizationId,
      organization_id: event.organizationId,
      metadata: { newOwnerId: event.newOwnerId },
    });
  }
}
