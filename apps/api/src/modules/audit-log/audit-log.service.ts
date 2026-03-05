import { Injectable } from '@nestjs/common';
import { PLAN_LIMITS } from '@opensaas/shared';

import { AuditLogRepository, type AuditLogEntry } from './audit-log.repository';

@Injectable()
export class AuditLogService {
  constructor(private readonly auditLogRepo: AuditLogRepository) {}

  async record(entry: AuditLogEntry): Promise<void> {
    await this.auditLogRepo.record(entry);
  }

  async listByOrg(
    orgId: string,
    orgPlan: string,
    pagination: { cursor?: string; limit: number },
  ) {
    const limits = PLAN_LIMITS[orgPlan as keyof typeof PLAN_LIMITS];
    const retentionDays = limits?.auditRetentionDays;

    return this.auditLogRepo.listByOrg(orgId, {
      ...pagination,
      retentionDays,
    });
  }

  async listByActor(actorId: string) {
    return this.auditLogRepo.listByActor(actorId);
  }

  async listByEntity(entityType: string, entityId: string) {
    return this.auditLogRepo.listByEntity(entityType, entityId);
  }
}
