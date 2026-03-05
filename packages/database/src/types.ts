import { type UsersTable } from './tables/users.table';
import { type OrganizationsTable } from './tables/organizations.table';
import { type MembershipsTable } from './tables/memberships.table';
import { type ProjectsTable } from './tables/projects.table';
import { type ApiKeysTable } from './tables/api-keys.table';
import { type AuditLogsTable } from './tables/audit-logs.table';
import { type SubscriptionsTable } from './tables/subscriptions.table';
import { type InvoicesTable } from './tables/invoices.table';
import { type SessionsTable } from './tables/sessions.table';
import { type InvitationsTable } from './tables/invitations.table';
import { type WebhookEndpointsTable } from './tables/webhook-endpoints.table';
import { type WebhookDeliveriesTable } from './tables/webhook-deliveries.table';
import { type IdempotencyKeysTable } from './tables/idempotency-keys.table';

export interface Database {
  users: UsersTable;
  organizations: OrganizationsTable;
  memberships: MembershipsTable;
  projects: ProjectsTable;
  api_keys: ApiKeysTable;
  audit_logs: AuditLogsTable;
  subscriptions: SubscriptionsTable;
  invoices: InvoicesTable;
  sessions: SessionsTable;
  invitations: InvitationsTable;
  webhook_endpoints: WebhookEndpointsTable;
  webhook_deliveries: WebhookDeliveriesTable;
  idempotency_keys: IdempotencyKeysTable;
}
