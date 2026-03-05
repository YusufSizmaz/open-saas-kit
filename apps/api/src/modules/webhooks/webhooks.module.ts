import { Module } from '@nestjs/common';

import { WebhooksService } from './webhooks.service';
import { WebhooksRepository } from './webhooks.repository';

@Module({
  providers: [WebhooksService, WebhooksRepository],
  exports: [WebhooksService],
})
export class WebhooksModule {}
