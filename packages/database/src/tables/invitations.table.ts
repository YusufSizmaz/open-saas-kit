import { Generated } from 'kysely';

export interface InvitationsTable {
  id: Generated<string>;
  organization_id: string;
  email: string;
  role: string;
  invited_by: string;
  token_hash: string;
  status: Generated<string>;
  expires_at: Date;
  accepted_at: Date | null;
  created_at: Generated<Date>;
}
