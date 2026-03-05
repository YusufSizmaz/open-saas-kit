import { ColumnType, Generated } from 'kysely';

export interface ProjectsTable {
  id: Generated<string>;
  organization_id: string;
  name: string;
  description: string | null;
  is_archived: Generated<boolean>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
  deleted_at: ColumnType<Date | null, Date | null, Date | null>;
  deleted_by: string | null;
}
