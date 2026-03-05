import { createRootRoute, Outlet } from '@tanstack/react-router';
import { AppErrorBoundary } from '../components/error-boundary';

export const Route = createRootRoute({
  component: () => (
    <AppErrorBoundary>
      <Outlet />
    </AppErrorBoundary>
  ),
});
