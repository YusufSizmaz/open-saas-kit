import { createTRPCReact, httpBatchLink } from '@trpc/react-query';
import superjson from 'superjson';

// Type-only import from the API — resolved at compile time only
import type { AppRouter } from '../../../../apps/api/src/trpc/trpc.router';
export type { AppRouter };

export const trpc = createTRPCReact<AppRouter>();

export function createTrpcClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: '/trpc',
        transformer: superjson,
        headers() {
          const headers: Record<string, string> = {};
          const token = localStorage.getItem('opensaas_access_token');
          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }
          const orgId = localStorage.getItem('opensaas_organization_id');
          if (orgId) {
            headers['x-organization-id'] = orgId;
          }
          return headers;
        },
      }),
    ],
  });
}
