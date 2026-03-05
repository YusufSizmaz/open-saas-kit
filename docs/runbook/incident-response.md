# Incident Response Runbook

## Severity Levels

| Level | Description | Response Time | Examples |
|-------|------------|---------------|----------|
| SEV1 | Service down, data loss risk | 15 min | DB crash, complete outage |
| SEV2 | Major feature broken | 1 hour | Auth broken, billing errors |
| SEV3 | Minor feature degraded | 4 hours | Slow queries, email delays |
| SEV4 | Cosmetic/non-critical | Next business day | UI glitch, typo |

## Incident Response Steps

### 1. Acknowledge
- Acknowledge the alert in PagerDuty/Slack
- Create incident channel: #incident-YYYY-MM-DD-title

### 2. Assess
- Check Sentry for error details
- Check health endpoints: `GET /health/live`, `GET /health/ready`
- Check logs: `docker logs opensaas-api --tail 100`
- Check database: `SELECT count(*) FROM pg_stat_activity;`
- Check Redis: `redis-cli info`

### 3. Mitigate
- If API down: check container health, restart if needed
- If DB overloaded: kill long-running queries, check connection pool
- If Redis down: rate limiting and caching will degrade gracefully
- If high error rate: check recent deployments, consider rollback

### 4. Resolve
- Apply fix or rollback
- Verify health endpoints return 200
- Monitor error rate for 15 minutes

### 5. Post-mortem
- Document timeline, root cause, and action items
- Store in `docs/postmortems/YYYY-MM-DD-title.md`

## Rollback Procedures

### API Rollback
```bash
# Revert to previous Docker image
docker compose -f docker-compose.prod.yml up -d --no-deps api

# Or revert git and rebuild
git revert HEAD
docker compose -f docker-compose.prod.yml build api
docker compose -f docker-compose.prod.yml up -d --no-deps api
```

### Database Rollback
```bash
# Run down migration
pnpm --filter @opensaas/database migrate:down

# Point-in-time recovery (if using WAL archiving)
pg_restore --target-time="2024-01-01 12:00:00" -d opensaas backup.sql
```

### Frontend Rollback
```bash
# Revert to previous build on CDN
# Or rebuild from previous commit
git checkout HEAD~1 -- apps/web/
pnpm --filter @opensaas/web build
```

## Health Check Commands

```bash
# API liveness
curl http://localhost:3000/health/live

# API readiness (includes DB + Redis)
curl http://localhost:3000/health/ready

# Database connectivity
psql $DATABASE_URL -c "SELECT 1;"

# Redis connectivity
redis-cli -u $REDIS_URL ping

# Queue health
# Check BullMQ dashboard or:
redis-cli -u $REDIS_URL llen bull:email:wait
```

## Contact

- On-call engineer: Check PagerDuty rotation
- Database admin: (configure your team contact)
- Security incidents: (configure your security contact)
