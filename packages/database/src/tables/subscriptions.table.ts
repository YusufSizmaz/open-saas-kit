import { Generated } from 'kysely';

export interface SubscriptionsTable {
  id: Generated<string>;
  organization_id: string;
  plan: string;
  status: string;
  external_id: string | null;
  current_period_start: Date;
  current_period_end: Date;
  canceled_at: Date | null;
  created_at: Generated<Date>;
}
