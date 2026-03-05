import { Generated } from 'kysely';

export interface ApiKeysTable {
  id: Generated<string>;
  organization_id: string;
  name: string;
  key_hash: string;
  key_prefix: string;
  last_used_at: Date | null;
  expires_at: Date | null;
  revoked_at: Date | null;
  created_at: Generated<Date>;
}
