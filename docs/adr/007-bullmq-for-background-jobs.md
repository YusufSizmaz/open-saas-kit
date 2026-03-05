# ADR-007: BullMQ for Background Jobs

## Status
Accepted

## Context
Several operations should not block the request/response cycle: email delivery, webhook dispatch, audit log processing, scheduled cleanup tasks.

## Decision
Use BullMQ with Redis for background job processing.

## Alternatives Considered
- **In-process setTimeout/setInterval**: No persistence, lost on restart, no retry mechanism.
- **pg-boss (PostgreSQL-based)**: Viable but adds load to the primary database; Redis is already in the stack for caching and rate limiting.
- **Temporal/Inngest**: More powerful but over-engineered for the current scope.

## Consequences
- **Positive**: Persistent jobs survive restarts, built-in retry with backoff, job scheduling (cron), rate limiting, concurrency control, dashboard via Bull Board.
- **Negative**: Redis dependency (already present), BullMQ API learning curve, requires worker process management.
