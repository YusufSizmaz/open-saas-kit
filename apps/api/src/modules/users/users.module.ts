import { Module } from '@nestjs/common';

import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { DataExportService } from './data-export.service';

@Module({
  providers: [UsersService, UsersRepository, DataExportService],
  exports: [UsersService, DataExportService],
})
export class UsersModule {}
