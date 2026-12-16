import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Membership } from '../entities/membership.entity';
import { Organization } from '../entities/organization.entity';
import { User } from '../../users/entities/user.entity';
import { AppError } from '../../../shared/errors/app-error';
import { ErrorCodes } from '../../../shared/errors/error-codes';
import { Role } from '../../../shared/enums';

@Injectable()
export class MembershipsRepository {
  constructor(
    @InjectRepository(Membership)
    private readonly repo: Repository<Membership>,
  ) {}

  async create(data: {
    userId: string;
    organizationId: string;
    role: string;
  }): Promise<Membership> {
    const membership = this.repo.create(data);
    return this.repo.save(membership);
  }

  async findByUserAndOrg(
    userId: string,
    organizationId: string,
  ): Promise<Membership | null> {
    return this.repo.findOne({ where: { userId, organizationId } });
  }

  async findByUserId(userId: string): Promise<Membership[]> {
    return this.repo.find({
      where: { userId },
      relations: ['organization'],
    });
  }

  async findByOrgId(organizationId: string): Promise<Membership[]> {
    return this.repo
      .createQueryBuilder('membership')
      .leftJoin('membership.user', 'user')
      .addSelect([
        'user.id',
        'user.email',
        'user.firstName',
        'user.lastName',
        'user.status',
      ])
      .where('membership.organizationId = :organizationId', {
        organizationId,
      })
      .getMany();
  }

  async changeRole(userId: string, organizationId: string, role: Role): Promise<Membership> {
    return this.repo.manager.transaction(async (manager) => {
      await manager.getRepository(Organization).findOne({
        where: { id: organizationId }, lock: { mode: 'pessimistic_write' },
      });
      const members = manager.getRepository(Membership);
      const target = await members.findOne({ where: { userId, organizationId } });
      if (!target) throw new AppError(ErrorCodes.NOT_A_MEMBER, 'Member not found', 404);
      if (target.role === Role.ADMIN && role !== Role.ADMIN) {
        const admins = await members.count({ where: { organizationId, role: Role.ADMIN } });
        if (admins <= 1) throw new AppError(ErrorCodes.LAST_ADMIN_REQUIRED, 'Assign another admin first', 409);
      }
      target.role = role;
      return members.save(target);
    });
  }

  async remove(userId: string, organizationId: string): Promise<void> {
    await this.repo.manager.transaction(async (manager) => {
      await manager.getRepository(Organization).findOne({
        where: { id: organizationId }, lock: { mode: 'pessimistic_write' },
      });
      const members = manager.getRepository(Membership);
      const target = await members.findOne({ where: { userId, organizationId } });
      if (!target) throw new AppError(ErrorCodes.NOT_A_MEMBER, 'Member not found', 404);
      if (target.role === Role.ADMIN) {
        const admins = await members.count({ where: { organizationId, role: Role.ADMIN } });
        if (admins <= 1) throw new AppError(ErrorCodes.LAST_ADMIN_REQUIRED, 'Assign another admin first', 409);
      }
      await members.remove(target);
      await manager.getRepository(User).update(
        { id: userId, currentOrganizationId: organizationId },
        { currentOrganizationId: null },
      );
    });
  }
}
