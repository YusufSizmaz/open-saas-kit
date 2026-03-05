import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { trpc } from '../../lib/trpc';

export const Route = createFileRoute('/_authenticated/audit-log')({
  component: AuditLogPage,
});

function AuditLogPage() {
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const logsQuery = trpc.auditLog.list.useQuery({ limit: 25, cursor });

  return (
    <>
      <h1 className="text-2xl font-bold">Audit Log</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Activity history for your organization. Retention depends on your plan.
      </p>

      <div className="mt-6 space-y-2">
        {logsQuery.isLoading && (
          <p className="text-sm text-muted-foreground">Loading...</p>
        )}

        {logsQuery.data?.items?.map((entry: any) => (
          <div key={entry.id} className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded bg-muted px-2 py-0.5 text-xs font-mono font-medium">
                  {entry.action}
                </span>
                <span className="text-xs text-muted-foreground">
                  {entry.entity_type}/{entry.entity_id.slice(0, 8)}...
                </span>
              </div>
              {entry.metadata && (
                <p className="mt-1 text-xs text-muted-foreground truncate">
                  {JSON.stringify(entry.metadata)}
                </p>
              )}
            </div>
            <div className="ml-4 text-right shrink-0">
              <p className="text-xs text-muted-foreground">
                {new Date(entry.created_at).toLocaleString()}
              </p>
              {entry.ip_address && (
                <p className="text-xs text-muted-foreground">{entry.ip_address}</p>
              )}
            </div>
          </div>
        ))}

        {logsQuery.data?.items?.length === 0 && (
          <div className="rounded-lg border p-8 text-center text-muted-foreground">
            <p className="text-sm">No audit log entries yet.</p>
          </div>
        )}

        {logsQuery.data?.hasMore && (
          <div className="flex justify-center pt-4">
            <button
              onClick={() => setCursor(logsQuery.data?.nextCursor ?? undefined)}
              className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent transition-colors"
            >
              Load more
            </button>
          </div>
        )}
      </div>
    </>
  );
}
