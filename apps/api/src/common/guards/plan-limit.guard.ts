import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { Kysely } from 'kysely';
import { Database } from '@opensaas/database';
import { PLAN_LIMITS } from '@opensaas/shared';

import { DATABASE_TOKEN } from '../tokens';

@Injectable()
export class PlanLimitGuard implements CanActivate {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const orgId = request.headers['x-organization-id'] as string;

    if (!orgId) return true;

    const org = await this.db
      .selectFrom('organizations')
      .where('id', '=', orgId)
      .where('deleted_at', 'is', null)
      .select(['plan'])
      .executeTakeFirst();

    if (!org) return true;

    const limits = PLAN_LIMITS[org.plan as keyof typeof PLAN_LIMITS];
    if (!limits) return true;

    // Attach limits to request for downstream use
    (request as any).planLimits = limits;
    (request as any).orgPlan = org.plan;

    return true;
  }
}
