import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('sessions')
    .addColumn('id', 'uuid', (col) => col.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('user_id', 'uuid', (col) => col.notNull().references('users.id'))
    .addColumn('refresh_token_hash', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('ip_address', sql`inet`, (col) => col.notNull())
    .addColumn('user_agent', 'text', (col) => col.notNull())
    .addColumn('device_name', 'varchar(255)')
    .addColumn('location', 'varchar(255)')
    .addColumn('last_active_at', 'timestamptz', (col) => col.defaultTo(sql`now()`).notNull())
    .addColumn('created_at', 'timestamptz', (col) => col.defaultTo(sql`now()`).notNull())
    .addColumn('revoked_at', 'timestamptz')
    .execute();

  await db.schema
    .createIndex('idx_sessions_token_hash')
    .on('sessions')
    .column('refresh_token_hash')
    .unique()
    .execute();

  await db.schema
    .createIndex('idx_sessions_user')
    .on('sessions')
    .column('user_id')
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('sessions').execute();
}
