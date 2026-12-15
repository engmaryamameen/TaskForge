import { Injectable, Logger } from '@nestjs/common';
import { MembershipsRepository } from '../repositories/memberships.repository';
import { Membership } from '../entities/membership.entity';
import { AppError } from '../../../shared/errors/app-error';
import { ErrorCodes } from '../../../shared/errors/error-codes';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EventType, Role } from '../../../shared/enums';
import { createDomainEvent } from '../../../shared/interfaces/domain-event.interface';

@Injectable()
export class MembershipsService {
  private readonly logger = new Logger(MembershipsService.name);

  constructor(
    private readonly membershipsRepository: MembershipsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async createMembership(
    userId: string,
    organizationId: string,
    role: string,
  ): Promise<Membership> {
    const existing = await this.membershipsRepository.findByUserAndOrg(
      userId,
      organizationId,
    );

    if (existing) {
      throw new AppError(
        ErrorCodes.ALREADY_MEMBER,
        'User is already a member of this organization',
        409,
      );
    }

    const membership = await this.membershipsRepository.create({
      userId,
      organizationId,
      role,
    });

    this.logger.log(
      `Membership created: user ${userId} → org ${organizationId} (${role})`,
    );

    return membership;
  }

  async getMembership(
    userId: string,
    organizationId: string,
  ): Promise<Membership | null> {
    return this.membershipsRepository.findByUserAndOrg(
      userId,
      organizationId,
    );
  }

  async listUserMemberships(userId: string): Promise<Membership[]> {
    return this.membershipsRepository.findByUserId(userId);
  }

  async listOrgMembers(organizationId: string): Promise<Membership[]> {
    return this.membershipsRepository.findByOrgId(organizationId);
  }

  async changeRole(userId: string, organizationId: string, role: Role, actorId: string): Promise<Membership> {
    const member = await this.membershipsRepository.changeRole(userId, organizationId, role);
    await this.eventEmitter.emitAsync(EventType.MEMBER_ROLE_UPDATED, createDomainEvent({
      type: EventType.MEMBER_ROLE_UPDATED,
      payload: { userId, entityId: member.id, role }, organizationId, triggeredBy: actorId,
    }));
    return member;
  }

  async removeMember(userId: string, organizationId: string, actorId: string): Promise<void> {
    await this.membershipsRepository.remove(userId, organizationId);
    await this.eventEmitter.emitAsync(EventType.MEMBER_REMOVED, createDomainEvent({
      type: EventType.MEMBER_REMOVED,
      payload: { userId, entityId: userId }, organizationId, triggeredBy: actorId,
    }));
  }
}
