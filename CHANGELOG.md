# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2024-01-01

### Added
- Monorepo setup with pnpm workspaces + Turborepo
- NestJS API with tRPC v11 integration
- PostgreSQL database with Kysely query builder
- 13 database migrations with indexes and triggers
- JWT authentication with refresh token rotation
- TOTP two-factor authentication with backup codes
- Progressive account lockout (brute force protection)
- Organization management with RBAC (owner/admin/member)
- Email invitations with expiry
- Project CRUD with soft delete
- API key management (SHA-256 hashed, org-scoped)
- Redis rate limiting (sliding window)
- Plan gating with PLAN_LIMITS enforcement
- Audit logging with domain events
- BullMQ background jobs (email, cleanup, invite expiry)
- Email notification system via SMTP
- Redis caching layer (cache-aside pattern)
- Structured logging with Pino
- Billing module with Stripe webhook support
- Idempotency keys for billing operations
- Webhook delivery system with signed payloads
- GDPR data export endpoint
- React frontend with TanStack Router
- Marketing pages (landing, pricing, features, legal)
- Auth pages (login, register, forgot password)
- Dashboard with sidebar navigation
- Health check endpoints (liveness + readiness)
- Docker Compose for development
- Production Dockerfiles (multi-stage)
- GitHub Actions CI/CD pipeline
- Renovate Bot configuration
- k6 load test baseline
- Architecture Decision Records (ADRs 001-007)
- SECURITY.md with OWASP Top 10 review
