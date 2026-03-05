# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| latest  | Yes       |

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

1. **Do NOT** open a public issue
2. Email the project maintainers (see repository contact info) with details
3. Include steps to reproduce, impact assessment, and any suggested fixes
4. We will acknowledge receipt within 48 hours
5. We aim to provide a fix within 7 days for critical issues

## Security Measures

This project implements:

- **Authentication**: JWT with refresh token rotation, bcrypt password hashing (cost factor 12)
- **2FA**: TOTP-based two-factor authentication with hashed backup codes
- **Brute Force Protection**: Progressive account lockout (5/10/15/20 attempts)
- **Rate Limiting**: Redis sliding window per IP/user with RFC 6585 headers
- **API Keys**: SHA-256 hashed, org-scoped, expirable, revocable
- **Input Validation**: Zod schemas at all API boundaries
- **SQL Injection Prevention**: Parameterized queries via Kysely (no raw SQL interpolation)
- **XSS Prevention**: React's built-in escaping + Content Security Policy headers
- **CSRF Protection**: SameSite cookies + CORS origin validation
- **Dependency Security**: Automated updates via Renovate Bot
- **Secrets Management**: Environment variables, never committed to source
- **Audit Logging**: All security-relevant actions logged with actor, IP, timestamp
- **Soft Delete**: 30-day grace period for account recovery
- **Data Encryption**: HTTPS enforced, sensitive data hashed at rest

## OWASP Top 10 Review

| Risk | Mitigation |
|------|-----------|
| A01 Broken Access Control | RBAC with membership middleware, org-scoped queries |
| A02 Cryptographic Failures | bcrypt for passwords, SHA-256 for API keys, HTTPS only |
| A03 Injection | Parameterized queries via Kysely, Zod input validation |
| A04 Insecure Design | Defense in depth, Result pattern, domain events |
| A05 Security Misconfiguration | Helmet headers, strict CORS, env validation with Zod |
| A06 Vulnerable Components | Renovate Bot for automated dependency updates |
| A07 Auth Failures | JWT rotation, progressive lockout, 2FA support |
| A08 Data Integrity Failures | Idempotency keys, database transactions, webhook signatures |
| A09 Logging Failures | Structured logging with Pino, audit log system |
| A10 SSRF | No user-controlled URL fetching in core app |
