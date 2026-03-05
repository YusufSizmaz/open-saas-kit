import { Generated } from 'kysely';

export interface MembershipsTable {
  id: Generated<string>;
  user_id: string;
  organization_id: string;
  role: string;
  invited_at: Date | null;
  accepted_at: Date | null;
  created_at: Generated<Date>;
}
