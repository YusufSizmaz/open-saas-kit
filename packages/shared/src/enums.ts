export enum UserRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member',
}

export enum SubscriptionPlan {
  FREE = 'free',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELED = 'canceled',
  PAST_DUE = 'past_due',
}

export enum InvitationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  EXPIRED = 'expired',
  REVOKED = 'revoked',
}

export enum InvoiceStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  PAID = 'paid',
  VOID = 'void',
  UNCOLLECTIBLE = 'uncollectible',
}

export enum AuditAction {
  USER_CREATED = 'user.created',
  USER_UPDATED = 'user.updated',
  USER_DELETED = 'user.deleted',
  ORG_CREATED = 'org.created',
  ORG_UPDATED = 'org.updated',
  ORG_DELETED = 'org.deleted',
  ORG_OWNERSHIP_TRANSFERRED = 'org.ownership_transferred',
  MEMBER_INVITED = 'member.invited',
  MEMBER_ACCEPTED = 'member.accepted',
  MEMBER_REMOVED = 'member.removed',
  PROJECT_CREATED = 'project.created',
  PROJECT_UPDATED = 'project.updated',
  PROJECT_DELETED = 'project.deleted',
  API_KEY_CREATED = 'api_key.created',
  API_KEY_REVOKED = 'api_key.revoked',
  SUBSCRIPTION_CHANGED = 'subscription.changed',
  SUBSCRIPTION_CANCELED = 'subscription.canceled',
  SECURITY_ACCOUNT_LOCKED = 'security.account_locked',
  SECURITY_NEW_DEVICE = 'security.new_device',
  SECURITY_2FA_ENABLED = 'security.2fa_enabled',
  SECURITY_2FA_DISABLED = 'security.2fa_disabled',
}

export enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  RATE_LIMITED = 'RATE_LIMITED',
  PLAN_LIMIT_EXCEEDED = 'PLAN_LIMIT_EXCEEDED',
  SOLE_OWNER = 'SOLE_OWNER',
  ALREADY_MEMBER = 'ALREADY_MEMBER',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}
