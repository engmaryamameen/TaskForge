import { Module } from '@nestjs/common';
import { QueueProducerModule } from './queue-producer.module';
import { ActivityWorker } from './workers/activity.worker';
import { ActivityModule } from '../../modules/activity/activity.module';
import { IntegrationsModule } from '../../modules/integrations/integrations.module';
import { SlackWorker } from './workers/slack.worker';

@Module({
  imports: [ActivityModule, IntegrationsModule, QueueProducerModule],
  providers: [ActivityWorker, SlackWorker],
})
export class QueueWorkerModule {}
