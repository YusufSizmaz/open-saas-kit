import { createFileRoute } from '@tanstack/react-router';
import { useEffect } from 'react';
import { trpc } from '../../lib/trpc';
import { useAuthStore } from '../../stores/auth.store';

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  const meQuery = trpc.user.me.useQuery();
  const orgsQuery = trpc.user.organizations.useQuery();
  const organizationId = useAuthStore((s) => s.organizationId);
  const setOrganizationId = useAuthStore((s) => s.setOrganizationId);

  // Auto-select first org if none is selected
  useEffect(() => {
    if (!organizationId && orgsQuery.data && orgsQuery.data.length > 0) {
      const firstOrg = orgsQuery.data[0] as any;
      setOrganizationId(firstOrg.org_id);
    }
  }, [organizationId, orgsQuery.data, setOrganizationId]);

  const handleSelectOrg = (org: any) => {
    setOrganizationId(org.org_id);
  };

  return (
    <>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Welcome back, {meQuery.data?.name || 'Loading...'}.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border p-6">
          <h3 className="text-sm font-medium text-muted-foreground">Organizations</h3>
          <p className="mt-2 text-3xl font-bold">{orgsQuery.data?.length ?? '-'}</p>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Your Organizations</h2>
        <div className="mt-4 space-y-2">
          {orgsQuery.data?.map((org: any) => {
            const isActive = org.org_id === organizationId;
            return (
              <button
                key={org.org_id}
                onClick={() => handleSelectOrg(org)}
                className={`flex w-full items-center justify-between rounded-lg border p-4 text-left transition-colors ${
                  isActive
                    ? 'border-primary bg-primary/5'
                    : 'hover:bg-accent'
                }`}
              >
                <div>
                  <p className="font-medium">{org.org_name}</p>
                  <p className="text-sm text-muted-foreground capitalize">{org.role}</p>
                </div>
                {isActive && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                    Active
                  </span>
                )}
              </button>
            );
          })}
          {orgsQuery.isLoading && (
            <p className="text-sm text-muted-foreground">Loading...</p>
          )}
          {orgsQuery.data?.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No organizations yet. Go to onboarding to create one.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
