# ADR-003: tRPC over REST/GraphQL

## Status

Accepted

## Context

We need an API layer that provides end-to-end type safety between the NestJS backend and React frontend without code generation.

## Decision

Use tRPC v11 via nestjs-trpc integration.

## Alternatives Considered

- **REST + OpenAPI + codegen** — Works but requires generation step, types can drift
- **GraphQL** — Powerful but heavy, requires schema definition, resolver boilerplate
- **gRPC** — Not suitable for browser clients without proxy

## Consequences

- Zero-codegen type safety from backend to frontend
- Automatic type inference in React components
- Not suitable for public APIs (tRPC is RPC, not REST) — supplement with OpenAPI for public consumers
- Tight coupling between client and server (acceptable for first-party clients)
