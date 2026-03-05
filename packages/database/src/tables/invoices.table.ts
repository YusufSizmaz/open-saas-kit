import { Generated } from 'kysely';

export interface InvoicesTable {
  id: Generated<string>;
  organization_id: string;
  subscription_id: string;
  external_id: string | null;
  amount_cents: number;
  currency: Generated<string>;
  status: string;
  period_start: Date;
  period_end: Date;
  paid_at: Date | null;
  hosted_invoice_url: string | null;
  created_at: Generated<Date>;
}
