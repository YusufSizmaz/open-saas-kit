import { Module } from '@nestjs/common';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    PinoLoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const isProduction = config.get('app.nodeEnv') === 'production';

        return {
          pinoHttp: {
            level: isProduction ? 'info' : 'debug',
            transport: isProduction
              ? undefined
              : { target: 'pino-pretty', options: { colorize: true, singleLine: true } },
            autoLogging: true,
            customProps: (req: any) => ({
              correlationId: req.correlationId,
              userId: req.user?.id,
            }),
            serializers: {
              req: (req: any) => ({
                method: req.method,
                url: req.url,
                correlationId: req.correlationId,
              }),
              res: (res: any) => ({
                statusCode: res.statusCode,
              }),
            },
            redact: {
              paths: ['req.headers.authorization', 'req.headers.cookie'],
              censor: '[REDACTED]',
            },
          },
        };
      },
    }),
  ],
})
export class LoggerModule {}
