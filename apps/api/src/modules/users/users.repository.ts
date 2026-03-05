import { Injectable, Inject } from '@nestjs/common';
import { Kysely, Transaction, sql } from 'kysely';
import { Database } from '@opensaas/database';

import { DATABASE_TOKEN } from '../../common/tokens';
import { BaseRepository } from '../../common/base.repository';

type Executor = Kysely<Database> | Transaction<Database>;

export interface CreateUserData {
  email: string;
  name: string;
  password_hash: string;
  email_verified_at?: Date | null;
}

export interface UpdateUserData {
  name?: string;
  avatar_url?: string | null;
  email_verified_at?: Date | null;
  last_login_at?: Date | null;
  totp_secret?: string | null;
  totp_enabled_at?: Date | null;
  backup_codes_hash?: string[] | null;
  failed_login_attempts?: number;
  locked_until?: Date | null;
  last_failed_login_at?: Date | null;
  password_hash?: string;
}

@Injectable()
export class UsersRepository extends BaseRepository<'users'> {
  constructor(@Inject(DATABASE_TOKEN) db: Kysely<Database>) {
    super(db, 'users');
  }

  async findByEmail(email: string, trx?: Executor) {
    return this.baseQuery(trx)
      .where('email', '=', email)
      .selectAll()
      .executeTakeFirst();
  }

  async create(data: CreateUserData, trx?: Executor) {
    return this.getExecutor(trx)
      .insertInto('users')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async update(id: string, data: UpdateUserData, trx?: Executor) {
    return this.getExecutor(trx)
      .updateTable('users')
      .set(data as any)
      .where('id', '=', id)
      .where('deleted_at', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async existsByEmail(email: string, trx?: Executor): Promise<boolean> {
    const result = await this.baseQuery(trx)
      .where('email', '=', email)
      .select(sql<number>`1`.as('exists'))
      .executeTakeFirst();
    return !!result;
  }
}
