# Deployment Runbook

## Environment Ladder

```
Development (local Docker Compose)
  -> Preview (per-PR, ephemeral)
    -> Staging (persistent, mirrors production)
      -> Production (blue-green deployment)
```

## Pre-deployment Checklist

- [ ] All CI checks pass (lint, typecheck, test, build)
- [ ] Database migrations reviewed and tested on staging
- [ ] No breaking API changes without versioning
- [ ] Environment variables updated if needed
- [ ] Rollback plan documented

## Deployment Steps

### 1. Build
```bash
# Build all packages
pnpm build

# Build Docker images
docker build -f infrastructure/docker/api.Dockerfile -t opensaas-api:latest .
docker build -f infrastructure/docker/web.Dockerfile -t opensaas-web:latest .
```

### 2. Database Migration
```bash
# Run pending migrations (always forward-only in production)
pnpm --filter @opensaas/database migrate
```

### 3. Deploy API
```bash
# Blue-green: deploy to standby, switch traffic
docker compose -f docker-compose.prod.yml up -d --no-deps api
```

### 4. Deploy Frontend
```bash
# Deploy static build to CDN
# Or: docker compose -f docker-compose.prod.yml up -d --no-deps web
```

### 5. Verify
```bash
# Health checks
curl https://api.example.com/health/live
curl https://api.example.com/health/ready

# Smoke test
curl https://api.example.com/trpc/health
```

## Database Migration Safety

- **Never** run destructive migrations in production without a backup
- **Always** test migrations on staging first
- **Prefer** additive migrations (add column, add table) over destructive ones
- **Use** `IF NOT EXISTS` for all CREATE statements
- **Keep** migration files immutable once deployed

## Rollback

See [incident-response.md](./incident-response.md#rollback-procedures) for rollback procedures.
