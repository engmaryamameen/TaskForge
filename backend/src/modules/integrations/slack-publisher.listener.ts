import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Queue } from 'bullmq';
import { randomUUID } from 'node:crypto';
import { NOTIFICATIONS_QUEUE } from '../../infrastructure/queue/queue.service';
import { DomainEvent } from '../../shared/interfaces';
import { SlackTaskEvent } from './slack.service';
import { SlackService } from './slack.service';

@Injectable()
export class SlackPublisherListener {
  private readonly logger = new Logger(SlackPublisherListener.name);

  constructor(
    @Inject(NOTIFICATIONS_QUEUE) private readonly queue: Queue,
    private readonly slack: SlackService,
  ) {}

  @OnEvent('task.*')
  async enqueue(event: DomainEvent) {
    const payload = event.payload as { entityId?: string; snapshot?: { title?: string; status?: string }; changes?: { status?: string } };
    if (!payload.entityId || !payload.snapshot?.title) return;
    if (!(await this.slack.status(event.organizationId)).connected) return;
    const data: SlackTaskEvent = {
      organizationId: event.organizationId,
      taskId: payload.entityId,
      type: event.type,
      title: payload.snapshot.title,
      status: payload.changes?.status ?? payload.snapshot.status,
    };
    try {
      await this.queue.add('slack.task', data, {
        jobId: event.eventId ?? randomUUID(),
        attempts: 4,
        backoff: { type: 'exponential', delay: 3000 },
        removeOnComplete: { age: 86400 },
        removeOnFail: { age: 604800 },
      });
    } catch (error) {
      this.logger.error(`Could not queue Slack task update: ${(error as Error).message}`);
    }
  }
}
