import { Generated } from 'kysely';

export interface SessionsTable {
  id: Generated<string>;
  user_id: string;
  refresh_token_hash: string;
  ip_address: string;
  user_agent: string;
  device_name: string | null;
  location: string | null;
  last_active_at: Date;
  created_at: Generated<Date>;
  revoked_at: Date | null;
}
