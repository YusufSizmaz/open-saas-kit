import crypto from 'node:crypto';

import { faker } from '@faker-js/faker';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Simple hash for seed data (not for production passwords)
async function hashPassword(password: string): Promise<string> {
  const hash = crypto.createHash('sha256').update(password).digest('hex');
  return `$seed$${hash}`;
}

export async function createUserFactory(
  overrides?: Partial<{
    email: string;
    name: string;
    password: string;
    password_hash: string;
    email_verified_at: Date | null;
  }>,
) {
  return {
    email: overrides?.email ?? faker.internet.email(),
    name: overrides?.name ?? faker.person.fullName(),
    password_hash: overrides?.password_hash ?? (await hashPassword(overrides?.password ?? 'ChangeMe123!')),
    email_verified_at: overrides?.email_verified_at ?? new Date(),
  };
}

export function createOrganizationFactory(
  overrides?: Partial<{
    name: string;
    slug: string;
    plan: string;
  }>,
) {
  const name = overrides?.name ?? faker.company.name();
  return {
    name,
    slug: overrides?.slug ?? slugify(name),
    plan: overrides?.plan ?? 'free',
  };
}
