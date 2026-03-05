import { SubscriptionPlan } from './enums';

export interface PlanLimits {
  readonly maxMembers: number;
  readonly maxProjects: number;
  readonly maxApiKeys: number;
  readonly auditRetentionDays: number;
  readonly maxWebhooks: number;
  readonly features: readonly string[];
}

export const PLAN_LIMITS: Record<SubscriptionPlan, PlanLimits> = {
  [SubscriptionPlan.FREE]: {
    maxMembers: 3,
    maxProjects: 5,
    maxApiKeys: 2,
    auditRetentionDays: 7,
    maxWebhooks: 0,
    features: ['basic_dashboard'],
  },
  [SubscriptionPlan.PRO]: {
    maxMembers: 20,
    maxProjects: 50,
    maxApiKeys: 20,
    auditRetentionDays: 90,
    maxWebhooks: 5,
    features: ['basic_dashboard', 'advanced_analytics', 'priority_support'],
  },
  [SubscriptionPlan.ENTERPRISE]: {
    maxMembers: Infinity,
    maxProjects: Infinity,
    maxApiKeys: Infinity,
    auditRetentionDays: 365,
    maxWebhooks: Infinity,
    features: [
      'basic_dashboard',
      'advanced_analytics',
      'priority_support',
      'sso',
      'custom_branding',
    ],
  },
} as const;
