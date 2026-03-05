import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

import { MAILER_TOKEN } from '../common/tokens';

@Global()
@Module({
  providers: [
    {
      provide: MAILER_TOKEN,
      useFactory: (config: ConfigService): Transporter => {
        return createTransport({
          host: config.get<string>('mail.host', 'localhost'),
          port: config.get<number>('mail.port', 1025),
          secure: false,
          ignoreTLS: true,
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: [MAILER_TOKEN],
})
export class MailerModule {}
