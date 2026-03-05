import { createFileRoute, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/_public/')({
  component: LandingPage,
});

function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="py-24 sm:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Ship your SaaS faster
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Production-grade, type-safe SaaS starter with authentication, billing,
            team management, and everything you need to launch.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
            >
              Start Building
            </Link>
            <a
              href="https://github.com/YusufSizmaz/open-saas-kit"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center rounded-md border bg-background px-8 text-sm font-medium shadow-sm hover:bg-accent"
            >
              View on GitHub
            </a>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="border-t py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-center text-3xl font-bold tracking-tight">
            Everything you need
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            Built with senior-level engineering practices. No shortcuts.
          </p>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-lg border p-6">
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="border-t py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight">Modern Stack</h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            {techStack.map((tech) => (
              <span key={tech} className="rounded-full border px-4 py-2">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

const features = [
  { title: 'End-to-End Type Safety', description: 'Types flow from DB to UI. Zod + tRPC + Kysely. Zero duplication.' },
  { title: 'Authentication & 2FA', description: 'JWT with refresh rotation, TOTP 2FA, progressive lockout, session management.' },
  { title: 'Team Management', description: 'Organizations, roles (owner/admin/member), invitations, membership limits.' },
  { title: 'Billing & Subscriptions', description: 'Stripe integration, plan gating, dunning flow, proration.' },
  { title: 'API Keys', description: 'SHA-256 hashed, org-scoped, expirable, revocable. osk_ prefix.' },
  { title: 'Audit Logging', description: 'Domain events, plan-based retention, GDPR-compliant data export.' },
  { title: 'Webhooks', description: 'Signed payloads, retry with backoff, delivery audit trail.' },
  { title: 'Background Jobs', description: 'BullMQ + Redis for emails, cleanup, webhook delivery.' },
  { title: 'Production Ready', description: 'Docker, CI/CD, health checks, structured logging, Sentry.' },
];

const techStack = [
  'TypeScript', 'NestJS', 'React', 'tRPC v11', 'Kysely',
  'PostgreSQL', 'Redis', 'BullMQ', 'Zod', 'Tailwind CSS',
  'Vite', 'Turborepo', 'Docker',
];
