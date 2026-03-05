import { Generated } from 'kysely';

export interface IdempotencyKeysTable {
  key: string;
  response: unknown;
  status_code: number;
  created_at: Generated<Date>;
  expires_at: Generated<Date>;
}
