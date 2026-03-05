# ADR-002: Kysely over Prisma/Drizzle

## Status

Accepted

## Context

We need a type-safe database access layer for PostgreSQL that provides full control over queries without the overhead of a full ORM.

## Decision

Use Kysely as the query builder.

## Alternatives Considered

- **Prisma** — Great DX but heavy runtime, limited query flexibility, migration limitations
- **Drizzle** — Good alternative but less mature, smaller ecosystem
- **TypeORM** — Heavy, decorator-based, type safety issues

## Consequences

- Full SQL expressiveness with type safety
- No runtime query generation overhead
- Manual migration management (vs Prisma's auto-generation)
- Requires more boilerplate for simple CRUD (mitigated by BaseRepository)
