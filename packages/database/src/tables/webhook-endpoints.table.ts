import { Generated } from 'kysely';

export interface WebhookEndpointsTable {
  id: Generated<string>;
  organization_id: string;
  url: string;
  secret: string;
  events: string[];
  is_active: Generated<boolean>;
  created_at: Generated<Date>;
}
