import { SubscriptionPlan } from './enums';
import { PLAN_LIMITS } from './plans';

export interface PlanPricing {
  readonly key: SubscriptionPlan;
  readonly name: string;
  readonly price: number;
  readonly description: string;
  readonly features: readonly string[];
  readonly highlighted: boolean;
}

export const PLAN_PRICING: readonly PlanPricing[] = [
  {
    key: SubscriptionPlan.FREE,
    name: 'Free',
    price: 0,
    description: 'For side projects and experimentation.',
    features: [
      `${PLAN_LIMITS[SubscriptionPlan.FREE].maxMembers} team members`,
      `${PLAN_LIMITS[SubscriptionPlan.FREE].maxProjects} projects`,
      `${PLAN_LIMITS[SubscriptionPlan.FREE].maxApiKeys} API keys`,
      `${PLAN_LIMITS[SubscriptionPlan.FREE].auditRetentionDays}-day audit log`,
      'Community support',
    ],
    highlighted: false,
  },
  {
    key: SubscriptionPlan.PRO,
    name: 'Pro',
    price: 29,
    description: 'For growing teams shipping real products.',
    features: [
      `${PLAN_LIMITS[SubscriptionPlan.PRO].maxMembers} team members`,
      `${PLAN_LIMITS[SubscriptionPlan.PRO].maxProjects} projects`,
      `${PLAN_LIMITS[SubscriptionPlan.PRO].maxApiKeys} API keys`,
      `${PLAN_LIMITS[SubscriptionPlan.PRO].auditRetentionDays}-day audit log`,
      `${PLAN_LIMITS[SubscriptionPlan.PRO].maxWebhooks} webhook endpoints`,
      'Advanced analytics',
      'Priority support',
    ],
    highlighted: true,
  },
  {
    key: SubscriptionPlan.ENTERPRISE,
    name: 'Enterprise',
    price: 99,
    description: 'For organizations with advanced needs.',
    features: [
      'Unlimited members',
      'Unlimited projects',
      'Unlimited API keys',
      `${PLAN_LIMITS[SubscriptionPlan.ENTERPRISE].auditRetentionDays}-day audit log`,
      'Unlimited webhooks',
      'SSO / SAML',
      'Custom branding',
      'Dedicated support',
    ],
    highlighted: false,
  },
] as const;
