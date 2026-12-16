import { Injectable, Logger } from '@nestjs/common';
import { ActivityRepository } from '../repositories/activity.repository';
import { ActivityFilterDto } from '../dto';
import { DomainEvent } from '../../../shared/interfaces';
import { SubscriptionService } from '../../billing/services/subscription.service';

@Injectable()
export class ActivityService {
  private readonly logger = new Logger(ActivityService.name);

  constructor(private readonly activityRepository: ActivityRepository, private readonly subscriptions: SubscriptionService) {}

  async log(event: DomainEvent): Promise<void> {
    const entityType = event.type.split('.')[0];
    const entityId = event.payload?.entityId;

    if (!entityId || !event.organizationId) {
      this.logger.warn(
        `Skipping activity log: missing entityId or organizationId for ${event.type}`,
      );
      return;
    }

    await this.activityRepository.create({
      organizationId: event.organizationId,
      eventType: event.type,
      entityType,
      entityId,
      payload: event.payload,
      triggeredBy: event.triggeredBy,
    });
  }

  async findAll(organizationId: string, filters: ActivityFilterDto) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const { planId } = await this.subscriptions.getEntitlements(organizationId);
    const historyMonths = planId === 'enterprise' ? null : planId === 'pro' ? 6 : 3;
    const visibleSince = historyMonths === null ? undefined : new Date();
    if (visibleSince && historyMonths) visibleSince.setUTCMonth(visibleSince.getUTCMonth() - historyMonths);

    const [data, total] = await this.activityRepository.findByOrg(
      organizationId,
      filters,
      page,
      limit,
      visibleSince,
    );

    return { data, meta: { page, total, historyMonths } };
  }
}
