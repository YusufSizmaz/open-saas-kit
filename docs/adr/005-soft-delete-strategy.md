# ADR-005: Soft Delete Strategy

## Status
Accepted

## Context
Deleting data in a SaaS has regulatory (GDPR), audit, and user experience implications. Hard deletes are irreversible and can break foreign key references.

## Decision
Use soft delete (`deleted_at` + `deleted_by` columns) for all entities except invoices and audit logs (which are append-only).

## Alternatives Considered
- **Hard delete**: Simpler but irreversible, breaks audit trails, violates GDPR grace period requirements.
- **Soft delete with separate archive table**: More complex, no clear benefit over column-based approach.

## Consequences
- **Positive**: 30-day recovery window for users, audit trail preserved, GDPR grace period compliance, referential integrity maintained.
- **Negative**: All queries must filter `WHERE deleted_at IS NULL` (handled by BaseRepository), storage grows (mitigated by scheduled hard-delete cron).
- **Data lifecycle**: Users hard-deleted after 30 days, organizations/projects after 90 days, audit logs retained 7 years.
