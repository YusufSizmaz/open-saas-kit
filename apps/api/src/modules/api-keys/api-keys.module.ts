import { Module } from '@nestjs/common';

import { ApiKeysService } from './api-keys.service';
import { ApiKeysRepository } from './api-keys.repository';

@Module({
  providers: [ApiKeysService, ApiKeysRepository],
  exports: [ApiKeysService],
})
export class ApiKeysModule {}
