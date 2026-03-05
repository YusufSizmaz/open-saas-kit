import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('memberships')
    .addColumn('id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('user_id', 'uuid', (col) => col.notNull().references('users.id'))
    .addColumn('organization_id', 'uuid', (col) => col.notNull().references('organizations.id'))
    .addColumn('role', 'varchar(50)', (col) => col.notNull())
    .addColumn('invited_at', 'timestamptz')
    .addColumn('accepted_at', 'timestamptz')
    .addColumn('created_at', 'timestamptz', (col) => col.defaultTo(sql`now()`).notNull())
    .addUniqueConstraint('uq_memberships_user_org', ['user_id', 'organization_id'])
    .execute();

  await db.schema
    .createIndex('idx_memberships_user_org')
    .on('memberships')
    .columns(['user_id', 'organization_id'])
    .unique()
    .execute();

  await db.schema
    .createIndex('idx_memberships_org')
    .on('memberships')
    .column('organization_id')
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('memberships').execute();
}
