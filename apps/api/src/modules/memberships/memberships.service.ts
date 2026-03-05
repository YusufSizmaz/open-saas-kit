import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { type MemberResponse } from '@opensaas/api-contract';
import { type Result, ok, err, type AppError, UserRole, PLAN_LIMITS } from '@opensaas/shared';

import { DOMAIN_EVENTS } from '../../common/events/domain-events';
import { MembershipsRepository } from './memberships.repository';
import { MembershipMapper } from './memberships.mapper';

@Injectable()
export class MembershipsService {
  constructor(
    private readonly membershipsRepo: MembershipsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async listByOrg(orgId: string): Promise<MemberResponse[]> {
    const members = await this.membershipsRepo.listByOrg(orgId);
    return MembershipMapper.toListResponse(members);
  }

  async listByUser(userId: string) {
    return this.membershipsRepo.listByUser(userId);
  }

  async getMembership(userId: string, orgId: string) {
    return this.membershipsRepo.findByUserAndOrg(userId, orgId);
  }

  async updateRole(
    memberId: string,
    newRole: string,
    orgId: string,
    actorId: string,
  ): Promise<Result<MemberResponse, AppError>> {
    const membership = await this.membershipsRepo.findById(memberId);
    if (!membership || membership.organization_id !== orgId) {
      return err({ code: 'NOT_FOUND', message: 'Member not found' });
    }

    // Cannot change owner role via this method
    if (membership.role === UserRole.OWNER) {
      return err({
        code: 'FORBIDDEN',
        message: 'Cannot change owner role. Use ownership transfer instead.',
      });
    }

    // Cannot assign owner role via this method
    if (newRole === UserRole.OWNER) {
      return err({
        code: 'FORBIDDEN',
        message: 'Cannot assign owner role. Use ownership transfer instead.',
      });
    }

    await this.membershipsRepo.updateRole(memberId, newRole);

    const members = await this.membershipsRepo.listByOrg(orgId);
    const updated = members.find((m) => m.id === memberId);
    if (!updated) {
      return err({ code: 'NOT_FOUND', message: 'Member not found after update' });
    }

    return ok(MembershipMapper.toResponse(updated));
  }

  async removeMember(
    memberId: string,
    orgId: string,
    actorId: string,
  ): Promise<Result<void, AppError>> {
    const membership = await this.membershipsRepo.findById(memberId);
    if (!membership || membership.organization_id !== orgId) {
      return err({ code: 'NOT_FOUND', message: 'Member not found' });
    }

    // Cannot remove owner
    if (membership.role === UserRole.OWNER) {
      return err({
        code: 'FORBIDDEN',
        message: 'Cannot remove the organization owner',
      });
    }

    // Cannot remove self (use leave instead)
    if (membership.user_id === actorId) {
      return err({
        code: 'FORBIDDEN',
        message: 'Cannot remove yourself. Use the leave endpoint instead.',
      });
    }

    await this.membershipsRepo.remove(memberId);

    this.eventEmitter.emit(DOMAIN_EVENTS.MEMBER_REMOVED, {
      membershipId: memberId,
      organizationId: orgId,
      userId: membership.user_id,
      removedBy: actorId,
    });

    return ok(undefined);
  }

  async leaveOrg(
    userId: string,
    orgId: string,
  ): Promise<Result<void, AppError>> {
    const membership = await this.membershipsRepo.findByUserAndOrg(userId, orgId);
    if (!membership) {
      return err({ code: 'NOT_FOUND', message: 'Not a member of this organization' });
    }

    // Owner cannot leave without transferring ownership
    if (membership.role === UserRole.OWNER) {
      return err({
        code: 'SOLE_OWNER',
        message: 'Transfer ownership before leaving the organization',
      });
    }

    await this.membershipsRepo.remove(membership.id);
    return ok(undefined);
  }

  async checkSoleOwnership(
    userId: string,
  ): Promise<{ organizationId: string; organizationName: string }[]> {
    const rows = await this.membershipsRepo.findOwnedOrgsByUser(userId);
    return rows.map((r) => ({
      organizationId: r.organization_id,
      organizationName: r.organization_name,
    }));
  }

  async canAddMember(orgId: string, orgPlan: string): Promise<Result<void, AppError>> {
    const currentCount = await this.membershipsRepo.countByOrg(orgId);
    const limits = PLAN_LIMITS[orgPlan as keyof typeof PLAN_LIMITS];
    if (!limits) {
      return err({ code: 'INTERNAL_ERROR', message: 'Unknown plan' });
    }

    if (currentCount >= limits.maxMembers) {
      return err({
        code: 'PLAN_LIMIT_EXCEEDED',
        message: `Plan allows max ${limits.maxMembers} members`,
      });
    }

    return ok(undefined);
  }
}
