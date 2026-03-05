import { Module } from '@nestjs/common';

import { AuditLogService } from './audit-log.service';
import { AuditLogRepository } from './audit-log.repository';
import { AuditLogListener } from './audit-log.listener';

@Module({
  providers: [AuditLogService, AuditLogRepository, AuditLogListener],
  exports: [AuditLogService],
})
export class AuditLogModule {}
