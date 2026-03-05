import { createFileRoute, Outlet, Link, useNavigate } from '@tanstack/react-router';
import { useAuthStore } from '../stores/auth.store';
import { trpc } from '../lib/trpc';

export const Route = createFileRoute('/_authenticated')({
  component: AuthenticatedLayout,
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState();
    if (!isAuthenticated) {
      throw new Error('Not authenticated');
    }
  },
  errorComponent: () => {
    window.location.href = '/login';
    return null;
  },
});

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: 'H' },
  { label: 'Projects', to: '/projects', icon: 'P' },
  { label: 'Members', to: '/members', icon: 'M' },
  { label: 'API Keys', to: '/api-keys', icon: 'K' },
  { label: 'Billing', to: '/billing', icon: 'B' },
  { label: 'Audit Log', to: '/audit-log', icon: 'A' },
  { label: 'Org Settings', to: '/org-settings', icon: 'O' },
  { label: 'Settings', to: '/settings', icon: 'S' },
];

function AuthenticatedLayout() {
  const storeLogout = useAuthStore((s) => s.logout);
  const organizationId = useAuthStore((s) => s.organizationId);
  const setOrganizationId = useAuthStore((s) => s.setOrganizationId);
  const navigate = useNavigate();
  const meQuery = trpc.user.me.useQuery();
  const orgsQuery = trpc.user.organizations.useQuery();

  const logoutMutation = trpc.auth.logout.useMutation({
    onSettled: () => {
      storeLogout();
      navigate({ to: '/login' });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-muted/30 flex flex-col">
        <div className="flex h-16 items-center border-b px-6">
          <Link to="/dashboard" className="text-lg font-bold tracking-tight">
            Open SaaS Kit
          </Link>
        </div>

        {/* Organization Switcher */}
        {orgsQuery.data && orgsQuery.data.length > 0 && (
          <div className="border-b p-3">
            <select
              value={organizationId || ''}
              onChange={(e) => setOrganizationId(e.target.value || null)}
              className="w-full rounded-md border bg-background px-2 py-1.5 text-sm font-medium"
            >
              <option value="">Select organization...</option>
              {orgsQuery.data.map((org: any) => (
                <option key={org.org_id} value={org.org_id}>
                  {org.org_name}
                </option>
              ))}
            </select>
          </div>
        )}

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors [&.active]:bg-accent [&.active]:text-foreground"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded bg-muted text-xs font-bold">
                {item.icon}
              </span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {meQuery.data?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{meQuery.data?.name || 'Loading...'}</p>
              <p className="text-xs text-muted-foreground truncate">{meQuery.data?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="mt-3 flex h-8 w-full items-center justify-center rounded-md border text-xs font-medium hover:bg-accent transition-colors disabled:opacity-50"
          >
            {logoutMutation.isPending ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto max-w-5xl p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
