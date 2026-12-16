import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../redis';
import { SlackService, SlackTaskEvent } from '../../../modules/integrations/slack.service';

@Injectable()
export class SlackWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SlackWorker.name);
  private worker: Worker;

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis, private readonly slack: SlackService) {}

  onModuleInit() {
    this.worker = new Worker('notifications', async (job: Job<SlackTaskEvent>) => {
      if (job.name === 'slack.task') await this.slack.sendTaskEvent(job.data);
    }, { connection: this.redis, concurrency: 3 });
    this.worker.on('failed', (job, error) => {
      this.logger.error(`Slack job ${job?.id} failed: ${error.message}`);
    });
    this.logger.log('Slack worker started');
  }

  async onModuleDestroy() {
    await this.worker?.close();
  }
}
