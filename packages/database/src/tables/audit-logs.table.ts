import { Generated } from 'kysely';

export interface AuditLogsTable {
  id: Generated<string>;
  organization_id: string | null;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: unknown | null;
  ip_address: string | null;
  created_at: Generated<Date>;
}
