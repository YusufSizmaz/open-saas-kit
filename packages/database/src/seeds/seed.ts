import { createDatabase } from '../db';
import { createUserFactory, createOrganizationFactory } from './factories';

async function main() {
  const connectionString = process.env['DATABASE_URL'];
  if (!connectionString) {
    console.error('DATABASE_URL environment variable is required');
    process.exit(1);
  }

  const seedEmail = process.env['SEED_ADMIN_EMAIL'] || 'admin@example.com';
  const seedPassword = process.env['SEED_ADMIN_PASSWORD'] || 'ChangeMe123!';
  const seedOrgName = process.env['SEED_ORG_NAME'] || 'My Organization';

  const db = createDatabase({ connectionString });

  await db.transaction().execute(async (trx) => {
    const admin = await trx
      .insertInto('users')
      .values(await createUserFactory({ email: seedEmail, name: 'Admin User', password: seedPassword }))
      .returningAll()
      .executeTakeFirstOrThrow();

    const org = await trx
      .insertInto('organizations')
      .values(createOrganizationFactory({ name: seedOrgName, plan: 'free' }))
      .returningAll()
      .executeTakeFirstOrThrow();

    await trx
      .insertInto('memberships')
      .values({
        user_id: admin.id,
        organization_id: org.id,
        role: 'owner',
      })
      .execute();

    console.log('Seeded successfully!');
    console.log(`Admin email: ${seedEmail}`);
    console.log('Organization:', seedOrgName);
    console.log('');
    console.log('Tip: Set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, and SEED_ORG_NAME env vars to customize.');
  });

  await db.destroy();
}

main();
