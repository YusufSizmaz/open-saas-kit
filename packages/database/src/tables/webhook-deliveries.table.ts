import { Generated } from 'kysely';

export interface WebhookDeliveriesTable {
  id: Generated<string>;
  webhook_endpoint_id: string;
  event_type: string;
  payload: unknown;
  response_status: number | null;
  response_body: string | null;
  attempt: Generated<number>;
  delivered_at: Date | null;
  failed_at: Date | null;
  next_retry_at: Date | null;
  created_at: Generated<Date>;
}
