# Contributing to Open SaaS Kit

Thank you for your interest in contributing!

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/open-saat-kit.git`
3. Install dependencies: `pnpm install`
4. Copy environment variables: `cp .env.example .env`
5. Start infrastructure: `docker compose up -d`
6. Run migrations: `pnpm --filter @opensaas/database migrate`
7. Seed the database: `pnpm --filter @opensaas/database seed`
8. Start development: `pnpm dev`

## Development Workflow

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Ensure tests pass: `pnpm test`
4. Ensure types are correct: `pnpm typecheck`
5. Ensure linting passes: `pnpm lint`
6. Commit using conventional commits: `feat: add new feature`
7. Push and open a Pull Request

## Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `chore:` - Tooling, dependencies, config
- `refactor:` - Code restructuring without behavior change
- `test:` - Adding or modifying tests
- `perf:` - Performance improvement

## Architecture Rules

- Modules export only services, never repositories or internal types
- Services return `Result<T, E>` for business logic
- Database entities are never returned directly to clients (use mappers)
- Use DI tokens (`DATABASE_TOKEN`, `REDIS_TOKEN`) for infrastructure
- Events for cross-cutting concerns (audit, notifications)
- No circular module dependencies

## Pull Request Checklist

- [ ] Code follows existing patterns and conventions
- [ ] Types are correct (`pnpm typecheck` passes)
- [ ] Tests are added/updated for new functionality
- [ ] No `any` types introduced
- [ ] No security vulnerabilities introduced
- [ ] Documentation updated if needed

## Code of Conduct

Be respectful, constructive, and inclusive. See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
