import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { LoggerModule } from 'nestjs-pino';
import {
  databaseConfig,
  redisConfig,
  authConfig,
  billingConfig,
  envValidationSchema,
} from './config';
import { DatabaseModule } from './infrastructure/database/database.module';
import { RedisModule } from './infrastructure/redis';
import { QueueWorkerModule } from './infrastructure/queue';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { MailModule } from './modules/mail/mail.module';
import { CacheModule } from './infrastructure/cache/cache.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, redisConfig, authConfig, billingConfig],
      validationSchema: envValidationSchema,
      validationOptions: { abortEarly: false },
    }),

    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV === 'development'
            ? { target: 'pino-pretty', options: { colorize: true } }
            : undefined,
        autoLogging: false,
      },
    }),

    DatabaseModule,

    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: '.',
    }),

    RedisModule,

    MailModule,

    CacheModule,

    IntegrationsModule,

    QueueWorkerModule,
  ],
})
export class WorkerModule {}
