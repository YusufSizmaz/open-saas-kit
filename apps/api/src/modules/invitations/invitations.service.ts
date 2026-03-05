import { Injectable, Inject } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import crypto from 'node:crypto';
import { Kysely } from 'kysely';
import { Database } from '@opensaas/database';
import {
  type Result,
  ok,
  err,
  type AppError,
  UserRole,
  INVITATION_EXPIRY_DAYS,
  PLAN_LIMITS,
} from '@opensaas/shared';

import { DATABASE_TOKEN } from '../../common/tokens';
import { DOMAIN_EVENTS, MemberInvitedEvent, MemberAcceptedEvent } from '../../common/events/domain-events';
import { InvitationsRepository } from './invitations.repository';
import { MembershipsRepository } from '../memberships/memberships.repository';

@Injectable()
export class InvitationsService {
  constructor(
    private readonly invitationsRepo: InvitationsRepository,
    private readonly membershipsRepo: MembershipsRepository,
    @Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async invite(
    orgId: string,
    email: string,
    role: string,
    invitedBy: string,
    orgPlan: string,
  ): Promise<Result<{ token: string }, AppError>> {
    // Cannot invite with owner role
    if (role === UserRole.OWNER) {
      return err({ code: 'FORBIDDEN', message: 'Cannot assign owner role via invitation' });
    }

    // Check if already a member
    const existingMember = await this.membershipsRepo.findByOrgAndEmail(orgId, email);
    if (existingMember) {
      return err({ code: 'ALREADY_MEMBER', message: 'User is already a member' });
    }

    // Check for pending invitation
    const pendingInvite = await this.invitationsRepo.findPendingByOrgAndEmail(orgId, email);
    if (pendingInvite) {
      return err({ code: 'CONFLICT', message: 'A pending invitation already exists for this email' });
    }

    // Check plan limits
    const memberCount = await this.membershipsRepo.countByOrg(orgId);
    const pendingCount = await this.invitationsRepo.countPendingByOrg(orgId);
    const limits = PLAN_LIMITS[orgPlan as keyof typeof PLAN_LIMITS];
    if (limits && memberCount + pendingCount >= limits.maxMembers) {
      return err({
        code: 'PLAN_LIMIT_EXCEEDED',
        message: `Plan allows max ${limits.maxMembers} members`,
      });
    }

    // Generate token
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + INVITATION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    await this.invitationsRepo.create({
      organization_id: orgId,
      email,
      role,
      invited_by: invitedBy,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    this.eventEmitter.emit(
      DOMAIN_EVENTS.MEMBER_INVITED,
      new MemberInvitedEvent(token, orgId, email, role, invitedBy),
    );

    return ok({ token });
  }

  async accept(
    token: string,
    userId: string,
  ): Promise<Result<void, AppError>> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const invitation = await this.invitationsRepo.findByTokenHash(tokenHash);

    if (!invitation) {
      return err({ code: 'NOT_FOUND', message: 'Invalid or expired invitation' });
    }

    if (invitation.expires_at < new Date()) {
      await this.invitationsRepo.updateStatus(invitation.id, 'expired');
      return err({ code: 'FORBIDDEN', message: 'Invitation has expired' });
    }

    // Check if already a member
    const existingMembership = await this.membershipsRepo.findByUserAndOrg(
      userId,
      invitation.organization_id,
    );
    if (existingMembership) {
      await this.invitationsRepo.updateStatus(invitation.id, 'accepted', new Date());
      return err({ code: 'CONFLICT', message: 'Already a member of this organization' });
    }

    await this.db.transaction().execute(async (trx) => {
      await this.invitationsRepo.updateStatus(invitation.id, 'accepted', new Date(), trx);
      await this.membershipsRepo.create(
        {
          user_id: userId,
          organization_id: invitation.organization_id,
          role: invitation.role,
        },
        trx,
      );
    });

    this.eventEmitter.emit(
      DOMAIN_EVENTS.MEMBER_ACCEPTED,
      new MemberAcceptedEvent(invitation.id, invitation.organization_id, userId),
    );

    return ok(undefined);
  }

  async revoke(invitationId: string, orgId: string): Promise<Result<void, AppError>> {
    await this.invitationsRepo.updateStatus(invitationId, 'revoked');
    return ok(undefined);
  }

  async listByOrg(orgId: string) {
    return this.invitationsRepo.listByOrg(orgId);
  }

  async expireOldInvitations(): Promise<void> {
    await this.invitationsRepo.expirePendingInvitations();
  }
}
