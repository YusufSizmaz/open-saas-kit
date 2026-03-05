<p align="center">
  <strong>Open SaaS Kit</strong><br>
  Production-ready SaaS starter kit with end-to-end type safety
</p>

<p align="center">
  <a href="#features">Features</a> &middot;
  <a href="#quick-start">Quick Start</a> &middot;
  <a href="#architecture">Architecture</a> &middot;
  <a href="#project-structure">Project Structure</a> &middot;
  <a href="#configuration">Configuration</a> &middot;
  <a href="#deployment">Deployment</a> &middot;
  <a href="#contributing">Contributing</a>
</p>

<p align="center">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue.svg">
  <img alt="Node" src="https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg">
  <img alt="TypeScript" src="https://img.shields.io/badge/typescript-5.7-blue.svg">
  <img alt="PRs Welcome" src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg">
</p>

---

Open SaaS Kit is a batteries-included monorepo for building multi-tenant SaaS applications. It wires together authentication, billing, team management, and infrastructure so you can focus on your product -- not boilerplate.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Runtime** | Node.js 20+ &middot; TypeScript 5.7 |
| **API** | NestJS 10 &middot; tRPC v11 |
| **Database** | PostgreSQL 16 &middot; Kysely |
| **Frontend** | React 18 &middot; Vite 5 &middot; TanStack Router &middot; Tailwind CSS |
| **State** | Zustand &middot; TanStack Query |
| **Cache / Queue** | Redis &middot; BullMQ |
| **Auth** | JWT (access + refresh) &middot; TOTP 2FA &middot; API keys |
| **Billing** | Stripe Checkout &middot; Webhooks |
| **Infra** | Docker Compose &middot; Turborepo &middot; pnpm workspaces |
| **Quality** | ESLint &middot; Prettier &middot; Vitest &middot; Playwright &middot; GitHub Actions |

## Features

### Authentication & Security
- JWT with refresh token rotation (configurable expiry)
- TOTP two-factor authentication with backup codes
- Progressive account lockout on failed attempts
- Session management with device tracking
- API key authentication (SHA-256 hashed, org-scoped)
- Rate limiting with Redis sliding window

### Team & Organization
- Multi-tenant organization model
- Role-based access control (owner / admin / member)
- Email invitations with expiry
- Ownership transfer flow
- Plan-based member limits

### Billing & Subscriptions
- Stripe Checkout integration
- Subscription lifecycle (upgrade / downgrade / cancel)
- Dunning flow for failed payments
- Invoice history with hosted URLs
- Idempotency keys for billing operations
- Plan gating with graceful enforcement

### Developer Experience
- End-to-end type safety from database to UI
- Zod schemas as single source of truth
- tRPC v11 for typesafe API calls
- Kysely for type-safe SQL queries
- Hot reload across the entire stack
- Monorepo with pnpm + Turborepo

### Data & Compliance
- Audit logging with domain events
- GDPR data export (JSON)
- Account deletion with 30-day grace period
- Soft delete with configurable retention
- Webhook delivery with signed payloads
- Background jobs via BullMQ

## Quick Start

### Prerequisites

- **Node.js** >= 20
- **pnpm** >= 9
- **Docker** and **Docker Compose**

### 1. Clone and install

```bash
git clone https://github.com/AhmetYusuworx/open-saat-kit.git
cd open-saat-kit
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set your own values. At minimum, change the JWT secrets:

```env
JWT_SECRET=your-secret-at-least-32-characters-long
JWT_REFRESH_SECRET=another-secret-at-least-32-chars
```

See [Configuration](#configuration) for all available options.

### 3. Start infrastructure

```bash
docker compose up -d
```

This starts PostgreSQL 16, Redis 7, and Mailpit (local email testing at `http://localhost:8025`).

### 4. Run database migrations

```bash
pnpm db:migrate
```

### 5. Seed the database (optional)

```bash
pnpm db:seed
```

Creates a demo user and organization for local development. Credentials are printed to the console.

### 6. Start development

```bash
pnpm dev
```

| Service | URL |
|---------|-----|
| API | http://localhost:3000 |
| Web | http://localhost:5173 |
| Mailpit | http://localhost:8025 |

## Architecture

```
Browser (React + TanStack Router)
  |
  | tRPC (superjson over HTTP batch)
  |
NestJS API (tRPC adapter on Express)
  |
  +-- Auth Module (JWT, 2FA, sessions)
  +-- Organizations Module (multi-tenancy)
  +-- Memberships Module (RBAC)
  +-- Projects Module (CRUD + archival)
  +-- Billing Module (Stripe integration)
  +-- API Keys Module (hashed keys)
  +-- Webhooks Module (signed delivery)
  +-- Audit Log Module (domain events)
  +-- Notifications Module (BullMQ workers)
  |
  +-- PostgreSQL 16 (Kysely query builder)
  +-- Redis (sessions, rate limits, queues)
```

### Key Design Decisions

- **tRPC over REST/GraphQL** -- End-to-end type inference without code generation
- **Kysely over Prisma/Drizzle** -- Full SQL control with type safety, no schema DSL
- **Cursor pagination** -- Consistent performance on large datasets
- **Soft deletes** -- Configurable retention with hard-delete cleanup workers
- **JWT refresh rotation** -- Short-lived access tokens, long-lived rotated refresh tokens
- **Domain events** -- Audit logging and notifications decoupled from business logic

See [Architecture Decision Records](./docs/adr/) for detailed rationale.

## Project Structure

```
open-saat-kit/
|-- apps/
|   |-- api/              # NestJS API with tRPC
|   +-- web/              # React SPA (Vite + TanStack Router)
|
|-- packages/
|   |-- api-contract/     # Zod schemas shared between API and web
|   |-- database/         # Kysely migrations, seeds, type generation
|   |-- shared/           # Enums, constants, utilities (Result type, plan limits)
|   |-- email-templates/  # Transactional email templates and config
|   |-- eslint-config/    # Shared ESLint configuration
|   |-- tsconfig/         # Shared TypeScript configurations
|   +-- ui/               # Shared UI components
|
|-- docs/
|   |-- adr/              # Architecture Decision Records
|   +-- runbook/          # Deployment and incident response
|
|-- infrastructure/       # Docker configs for production
|-- .github/              # CI/CD workflows, issue templates
+-- docker-compose.yml    # Local development infrastructure
```

## Configuration

All configuration is via environment variables. Copy `.env.example` to `.env` and customize:

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | API server port | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | -- |
| `REDIS_URL` | Redis connection string | -- |
| `JWT_SECRET` | Access token signing secret (min 32 chars) | -- |
| `JWT_REFRESH_SECRET` | Refresh token signing secret (min 32 chars) | -- |
| `FRONTEND_URL` | Frontend URL for CORS and email links | `http://localhost:5173` |
| `SMTP_HOST` | SMTP server host | `localhost` |
| `SMTP_PORT` | SMTP server port | `1025` |
| `SMTP_FROM` | Sender email address | `noreply@example.com` |
| `STRIPE_SECRET_KEY` | Stripe API secret key | -- |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | -- |
| `SENTRY_DSN` | Sentry DSN for error tracking (optional) | -- |
| `VITE_SENTRY_DSN` | Sentry DSN for frontend (optional) | -- |

### Customizing Plans

Plan limits are defined in `packages/shared/src/plans.ts`. Modify the `PLAN_LIMITS` object to match your pricing model:

```typescript
export const PLAN_LIMITS: Record<SubscriptionPlan, PlanLimits> = {
  [SubscriptionPlan.FREE]: {
    maxMembers: 3,
    maxProjects: 5,
    maxApiKeys: 2,
    auditRetentionDays: 7,
    maxWebhooks: 0,
    features: ['basic_dashboard'],
  },
  // ... customize PRO and ENTERPRISE
};
```

Update the corresponding pricing display in `apps/web/src/routes/_public/pricing.tsx` and `apps/web/src/routes/_authenticated/billing.tsx`.

### Customizing Email Templates

Brand name, support email, and company details are configured in `packages/email-templates/src/config.ts`.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all services in development mode |
| `pnpm build` | Build all packages and apps |
| `pnpm lint` | Run ESLint across all packages |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm test` | Run unit tests (Vitest) |
| `pnpm test:e2e` | Run end-to-end tests (Playwright) |
| `pnpm test:coverage` | Run tests with coverage report |
| `pnpm format` | Format code with Prettier |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:seed` | Seed the database with demo data |
| `pnpm db:generate-types` | Regenerate Kysely types from database |
| `pnpm clean` | Remove all build artifacts and node_modules |

## Deployment

See the [Deployment Runbook](./docs/runbook/deployment.md) for production deployment instructions.

A production Docker Compose configuration is available at `docker-compose.prod.yml`, and Dockerfiles for multi-stage builds are in `infrastructure/docker/`.

### CI/CD

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push and pull request:

1. Install dependencies
2. Lint and type check
3. Run unit tests
4. Run integration tests
5. Build all packages

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

### Quick contribution steps

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make your changes with tests
4. Ensure CI passes: `pnpm lint && pnpm typecheck && pnpm test`
5. Open a Pull Request

## License

[MIT](./LICENSE)
