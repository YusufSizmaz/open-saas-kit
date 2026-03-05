import { ColumnType, Generated } from 'kysely';

export interface OrganizationsTable {
  id: Generated<string>;
  name: string;
  slug: string;
  logo_url: string | null;
  plan: Generated<string>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
  deleted_at: ColumnType<Date | null, Date | null, Date | null>;
  deleted_by: string | null;
}
