import { Module, Inject } from '@nestjs/common';
import { BullModule } from './bull.module';
import { EmailProcessor } from './processors/email.processor';
import { CleanupProcessor } from './processors/cleanup.processor';
import { NotificationListener } from './notification.listener';
import { EmailService } from './email.service';

@Module({
  imports: [BullModule],
  providers: [EmailProcessor, CleanupProcessor, NotificationListener, EmailService],
  exports: [EmailService],
})
export class NotificationsModule {}
