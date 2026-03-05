export class UserCreatedEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly organizationId: string | null,
  ) {}
}

export class UserDeletedEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
  ) {}
}

export class OrgCreatedEvent {
  constructor(
    public readonly organizationId: string,
    public readonly ownerId: string,
  ) {}
}

export class MemberInvitedEvent {
  constructor(
    public readonly invitationId: string,
    public readonly organizationId: string,
    public readonly email: string,
    public readonly role: string,
    public readonly invitedBy: string,
  ) {}
}

export class MemberAcceptedEvent {
  constructor(
    public readonly membershipId: string,
    public readonly organizationId: string,
    public readonly userId: string,
  ) {}
}

export class SubscriptionChangedEvent {
  constructor(
    public readonly organizationId: string,
    public readonly oldPlan: string,
    public readonly newPlan: string,
  ) {}
}

export class SubscriptionCanceledEvent {
  constructor(
    public readonly organizationId: string,
    public readonly plan: string,
  ) {}
}

export class ApiKeyCreatedEvent {
  constructor(
    public readonly apiKeyId: string,
    public readonly organizationId: string,
    public readonly createdBy: string,
  ) {}
}

export class ApiKeyRevokedEvent {
  constructor(
    public readonly apiKeyId: string,
    public readonly organizationId: string,
    public readonly revokedBy: string,
  ) {}
}

export class SecurityAccountLockedEvent {
  constructor(
    public readonly userId: string,
    public readonly attempts: number,
    public readonly ipAddress: string,
  ) {}
}

export class SecurityNewDeviceEvent {
  constructor(
    public readonly userId: string,
    public readonly sessionId: string,
    public readonly deviceName: string,
    public readonly ipAddress: string,
  ) {}
}

export class Security2FAEnabledEvent {
  constructor(public readonly userId: string) {}
}

export class Security2FADisabledEvent {
  constructor(public readonly userId: string) {}
}

export const DOMAIN_EVENTS = {
  USER_CREATED: 'user.created',
  USER_DELETED: 'user.deleted',
  ORG_CREATED: 'org.created',
  ORG_DELETED: 'org.deleted',
  ORG_OWNERSHIP_TRANSFERRED: 'org.ownership_transferred',
  MEMBER_INVITED: 'member.invited',
  MEMBER_ACCEPTED: 'member.accepted',
  MEMBER_REMOVED: 'member.removed',
  SUBSCRIPTION_CHANGED: 'subscription.changed',
  SUBSCRIPTION_CANCELED: 'subscription.canceled',
  API_KEY_CREATED: 'api_key.created',
  API_KEY_REVOKED: 'api_key.revoked',
  SECURITY_ACCOUNT_LOCKED: 'security.account_locked',
  SECURITY_NEW_DEVICE: 'security.new_device',
  SECURITY_2FA_ENABLED: 'security.2fa_enabled',
  SECURITY_2FA_DISABLED: 'security.2fa_disabled',
  INVITATION_EXPIRED: 'invitation.expired',
} as const;
