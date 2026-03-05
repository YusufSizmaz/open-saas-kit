import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('api_keys')
    .addColumn('id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('organization_id', 'uuid', (col) => col.notNull().references('organizations.id'))
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('key_hash', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('key_prefix', 'varchar(10)', (col) => col.notNull())
    .addColumn('last_used_at', 'timestamptz')
    .addColumn('expires_at', 'timestamptz')
    .addColumn('revoked_at', 'timestamptz')
    .addColumn('created_at', 'timestamptz', (col) => col.defaultTo(sql`now()`).notNull())
    .execute();

  await db.schema
    .createIndex('idx_api_keys_hash')
    .on('api_keys')
    .column('key_hash')
    .unique()
    .execute();

  await db.schema
    .createIndex('idx_api_keys_org')
    .on('api_keys')
    .column('organization_id')
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('api_keys').execute();
}
