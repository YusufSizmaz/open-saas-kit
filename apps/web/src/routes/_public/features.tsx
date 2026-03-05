import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_public/features')({
  component: FeaturesPage,
});

const featureSections = [
  {
    title: 'Authentication & Security',
    items: [
      'JWT with refresh token rotation (15min access, 7-day refresh)',
      'TOTP two-factor authentication with backup codes',
      'Progressive account lockout (5/10/15/20 attempts)',
      'Session management with device tracking',
      'API key authentication (SHA-256 hashed, org-scoped)',
      'Rate limiting with Redis sliding window',
    ],
  },
  {
    title: 'Team & Organization',
    items: [
      'Multi-tenant organization model',
      'Role-based access control (owner/admin/member)',
      'Email invitations with expiry',
      'Ownership transfer flow',
      'Plan-based member limits',
    ],
  },
  {
    title: 'Billing & Subscriptions',
    items: [
      'Stripe Checkout integration',
      'Subscription lifecycle (upgrade/downgrade/cancel)',
      'Dunning flow for failed payments',
      'Invoice history with hosted URLs',
      'Idempotency keys for billing operations',
      'Plan gating with graceful enforcement',
    ],
  },
  {
    title: 'Developer Experience',
    items: [
      'End-to-end type safety (DB to UI)',
      'Zod schemas as single source of truth',
      'tRPC v11 for typesafe API layer',
      'Kysely for type-safe SQL queries',
      'Hot reload across the entire stack',
      'Monorepo with pnpm + Turborepo',
    ],
  },
  {
    title: 'Infrastructure',
    items: [
      'Docker + Docker Compose for development',
      'Production Dockerfiles (multi-stage)',
      'GitHub Actions CI/CD pipeline',
      'Health check endpoints (liveness + readiness)',
      'Structured logging with Pino',
      'Sentry error tracking',
    ],
  },
  {
    title: 'Data & Compliance',
    items: [
      'Audit logging with domain events',
      'GDPR data export (user data as JSON)',
      'Account deletion with 30-day grace period',
      'Soft delete with configurable retention',
      'Webhook delivery with signed payloads',
      'Background jobs via BullMQ',
    ],
  },
];

function FeaturesPage() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight">Features</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything a production SaaS needs. Built with enterprise-grade engineering practices.
          </p>
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-2">
          {featureSections.map((section) => (
            <div key={section.title}>
              <h2 className="text-xl font-semibold">{section.title}</h2>
              <ul className="mt-4 space-y-2">
                {section.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <svg className="h-5 w-5 shrink-0 text-primary mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
