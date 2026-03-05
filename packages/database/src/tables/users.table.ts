import { ColumnType, Generated } from 'kysely';

export interface UsersTable {
  id: Generated<string>;
  email: string;
  name: string;
  password_hash: string;
  avatar_url: string | null;
  email_verified_at: ColumnType<Date | null, Date | null, Date | null>;
  last_login_at: ColumnType<Date | null, Date | null, Date | null>;
  totp_secret: string | null;
  totp_enabled_at: ColumnType<Date | null, Date | null, Date | null>;
  backup_codes_hash: string[] | null;
  failed_login_attempts: Generated<number>;
  locked_until: ColumnType<Date | null, Date | null, Date | null>;
  last_failed_login_at: ColumnType<Date | null, Date | null, Date | null>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
  deleted_at: ColumnType<Date | null, Date | null, Date | null>;
  deleted_by: string | null;
}
