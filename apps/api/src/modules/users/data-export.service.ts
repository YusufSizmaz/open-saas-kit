import { Injectable, Inject } from '@nestjs/common';
import { Kysely } from 'kysely';
import { Database } from '@opensaas/database';
import { type Result, ok, err, type AppError } from '@opensaas/shared';

import { DATABASE_TOKEN } from '../../common/tokens';

export interface UserDataExport {
  user: {
    id: string;
    email: string;
    name: string | null;
    createdAt: Date;
  };
  organizations: Array<{
    id: string;
    name: string;
    role: string;
    joinedAt: Date;
  }>;
  auditLogs: Array<{
    action: string;
    entityType: string;
    entityId: string;
    createdAt: Date;
  }>;
  apiKeys: Array<{
    id: string;
    name: string;
    keyPrefix: string;
    createdAt: Date;
  }>;
  exportedAt: string;
}

@Injectable()
export class DataExportService {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>) {}

  async exportUserData(userId: string): Promise<Result<UserDataExport, AppError>> {
    const user = await this.db
      .selectFrom('users')
      .where('id', '=', userId)
      .where('deleted_at', 'is', null)
      .select(['id', 'email', 'name', 'created_at'])
      .executeTakeFirst();

    if (!user) {
      return err({ code: 'NOT_FOUND', message: 'User not found' });
    }

    const [memberships, auditLogs, apiKeys] = await Promise.all([
      this.db
        .selectFrom('memberships')
        .innerJoin('organizations', 'organizations.id', 'memberships.organization_id')
        .where('memberships.user_id', '=', userId)
        .select([
          'organizations.id',
          'organizations.name',
          'memberships.role',
          'memberships.created_at as joined_at',
        ])
        .execute(),

      this.db
        .selectFrom('audit_logs')
        .where('actor_id', '=', userId)
        .select(['action', 'entity_type', 'entity_id', 'created_at'])
        .orderBy('created_at', 'desc')
        .execute(),

      this.db
        .selectFrom('api_keys')
        .innerJoin('memberships', 'memberships.organization_id', 'api_keys.organization_id')
        .where('memberships.user_id', '=', userId)
        .where('api_keys.revoked_at', 'is', null)
        .select([
          'api_keys.id',
          'api_keys.name',
          'api_keys.key_prefix',
          'api_keys.created_at',
        ])
        .execute(),
    ]);

    return ok({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.created_at,
      },
      organizations: memberships.map((m) => ({
        id: m.id,
        name: m.name,
        role: m.role,
        joinedAt: m.joined_at,
      })),
      auditLogs: auditLogs.map((a) => ({
        action: a.action,
        entityType: a.entity_type,
        entityId: a.entity_id,
        createdAt: a.created_at,
      })),
      apiKeys: apiKeys.map((k) => ({
        id: k.id,
        name: k.name,
        keyPrefix: k.key_prefix,
        createdAt: k.created_at,
      })),
      exportedAt: new Date().toISOString(),
    });
  }
}
