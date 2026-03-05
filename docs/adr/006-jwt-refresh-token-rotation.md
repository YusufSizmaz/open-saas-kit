# ADR-006: JWT with Refresh Token Rotation

## Status
Accepted

## Context
Authentication needs to balance security (short-lived credentials) with UX (users shouldn't re-login frequently).

## Decision
Use short-lived JWT access tokens (15 minutes) with rotating refresh tokens (7 days). Each refresh issues a new token pair and invalidates the old refresh token.

## Alternatives Considered
- **Long-lived JWTs**: Simple but high risk if compromised, no revocation mechanism.
- **Session-only (server-side)**: Requires DB lookup on every request, doesn't scale as well.
- **OAuth2 with external provider**: Over-engineering for a self-contained starter kit.

## Consequences
- **Positive**: Compromise window limited to 15 minutes, refresh token reuse detection (token family tracking), explicit session revocation, works across distributed instances.
- **Negative**: Requires client-side token management, refresh endpoint adds complexity, token rotation logic must handle race conditions.
