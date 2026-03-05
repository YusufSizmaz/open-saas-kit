# ADR-001: Monorepo with pnpm + Turborepo

## Status

Accepted

## Context

We need a project structure that supports multiple applications (API, Web) and shared packages (database, contracts, UI) while maintaining fast build times and a good developer experience.

## Decision

Use pnpm workspaces for package management and Turborepo for task orchestration.

## Alternatives Considered

- **Nx** — More features but heavier, steeper learning curve
- **Lerna** — Legacy tool, less active maintenance
- **Yarn Workspaces** — Viable but pnpm offers better disk efficiency and strictness

## Consequences

- Fast installs via pnpm's content-addressable store
- Turborepo caches build outputs across tasks
- Strict dependency resolution prevents phantom dependencies
- Requires all team members to use pnpm
