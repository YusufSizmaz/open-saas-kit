import { type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';

export interface TrpcContext {
  req: Request;
  res: Response;
  user: { id: string; email: string } | null;
  organizationId: string | null;
  sessionId: string | null;
  correlationId: string;
}

export function createContext(
  opts: { req: Request; res: Response },
  jwtSecret: string,
): TrpcContext {
  let user: { id: string; email: string } | null = null;
  let sessionId: string | null = null;

  // Extract JWT from Authorization header
  const authHeader = opts.req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, jwtSecret) as {
        sub: string;
        email: string;
        sessionId: string;
      };
      user = { id: payload.sub, email: payload.email };
      sessionId = payload.sessionId;
    } catch {
      // Invalid token — user remains null
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    organizationId: (opts.req.headers['x-organization-id'] as string) || null,
    sessionId,
    correlationId: (opts.req as any).correlationId || 'unknown',
  };
}
