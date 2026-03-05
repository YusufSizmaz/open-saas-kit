import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';

import { type TrpcContext } from './trpc.context';

export const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
  errorFormatter({ shape }) {
    return shape;
  },
});

export const router = t.router;
export const middleware = t.middleware;
export const mergeRouters = t.mergeRouters;
