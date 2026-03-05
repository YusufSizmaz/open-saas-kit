import { Injectable, Inject } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Kysely } from 'kysely';
import { Database } from '@opensaas/database';
import {
  type OrganizationResponse,
  type CreateOrganizationInput,
  type UpdateOrganizationInput,
} from '@opensaas/api-contract';
import { type Result, ok, err, type AppError, UserRole, SubscriptionPlan } from '@opensaas/shared';

import { DATABASE_TOKEN } from '../../common/tokens';
import { DOMAIN_EVENTS, OrgCreatedEvent } from '../../common/events/domain-events';
import { OrganizationsRepository } from './organizations.repository';
import { OrganizationMapper } from './organizations.mapper';

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly orgRepo: OrganizationsRepository,
    @Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async findById(id: string): Promise<Result<OrganizationResponse, AppError>> {
    const org = await this.orgRepo.findById(id);
    if (!org) {
      return err({ code: 'NOT_FOUND', message: 'Organization not found' });
    }
    return ok(OrganizationMapper.toResponse(org));
  }

  async findBySlug(slug: string): Promise<Result<OrganizationResponse, AppError>> {
    const org = await this.orgRepo.findBySlug(slug);
    if (!org) {
      return err({ code: 'NOT_FOUND', message: 'Organization not found' });
    }
    return ok(OrganizationMapper.toResponse(org));
  }

  async create(
    input: CreateOrganizationInput,
    userId: string,
  ): Promise<Result<OrganizationResponse, AppError>> {
    const slug = this.generateSlug(input.name);

    const existingSlug = await this.orgRepo.slugExists(slug);
    if (existingSlug) {
      return err({ code: 'CONFLICT', message: 'Organization slug already exists' });
    }

    const result = await this.db.transaction().execute(async (trx) => {
      const org = await this.orgRepo.create(
        { name: input.name, slug, plan: SubscriptionPlan.FREE },
        trx,
      );

      // Create owner membership
      await trx
        .insertInto('memberships')
        .values({
          user_id: userId,
          organization_id: org.id,
          role: UserRole.OWNER,
        })
        .execute();

      // Create default free subscription
      const now = new Date();
      const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      await trx
        .insertInto('subscriptions')
        .values({
          organization_id: org.id,
          plan: SubscriptionPlan.FREE,
          status: 'active',
          current_period_start: now,
          current_period_end: periodEnd,
        })
        .execute();

      return org;
    });

    this.eventEmitter.emit(
      DOMAIN_EVENTS.ORG_CREATED,
      new OrgCreatedEvent(result.id, userId),
    );

    return ok(OrganizationMapper.toResponse(result));
  }

  async update(
    id: string,
    input: UpdateOrganizationInput,
  ): Promise<Result<OrganizationResponse, AppError>> {
    const data: Record<string, unknown> = {};
    if (input.name !== undefined) data['name'] = input.name;
    if (input.logoUrl !== undefined) data['logo_url'] = input.logoUrl;

    const org = await this.orgRepo.update(id, data);
    return ok(OrganizationMapper.toResponse(org));
  }

  async delete(
    id: string,
    userId: string,
    password: string,
  ): Promise<Result<void, AppError>> {
    // Password verification should be done by the caller
    await this.db.transaction().execute(async (trx) => {
      // Soft delete org
      await this.orgRepo.softDelete(id, userId, trx);

      // Cascade soft-delete projects
      await trx
        .updateTable('projects')
        .set({ deleted_at: new Date(), deleted_by: userId } as any)
        .where('organization_id', '=', id)
        .where('deleted_at', 'is', null)
        .execute();

      // Revoke API keys
      await trx
        .updateTable('api_keys')
        .set({ revoked_at: new Date() })
        .where('organization_id', '=', id)
        .where('revoked_at', 'is', null)
        .execute();

      // Deactivate webhook endpoints
      await trx
        .updateTable('webhook_endpoints')
        .set({ is_active: false })
        .where('organization_id', '=', id)
        .execute();
    });

    this.eventEmitter.emit(DOMAIN_EVENTS.ORG_DELETED, { organizationId: id, deletedBy: userId });

    return ok(undefined);
  }

  async transferOwnership(
    orgId: string,
    currentOwnerId: string,
    targetMemberId: string,
  ): Promise<Result<void, AppError>> {
    // Verify target is a member
    const targetMembership = await this.db
      .selectFrom('memberships')
      .where('id', '=', targetMemberId)
      .where('organization_id', '=', orgId)
      .selectAll()
      .executeTakeFirst();

    if (!targetMembership) {
      return err({ code: 'NOT_FOUND', message: 'Target member not found in this organization' });
    }

    // Verify target user has verified email
    const targetUser = await this.db
      .selectFrom('users')
      .where('id', '=', targetMembership.user_id)
      .where('deleted_at', 'is', null)
      .selectAll()
      .executeTakeFirst();

    if (!targetUser || !targetUser.email_verified_at) {
      return err({
        code: 'FORBIDDEN',
        message: 'Target member must have a verified email address',
      });
    }

    await this.db.transaction().execute(async (trx) => {
      // Set target to owner
      await trx
        .updateTable('memberships')
        .set({ role: UserRole.OWNER })
        .where('id', '=', targetMemberId)
        .execute();

      // Demote current owner to admin
      await trx
        .updateTable('memberships')
        .set({ role: UserRole.ADMIN })
        .where('organization_id', '=', orgId)
        .where('user_id', '=', currentOwnerId)
        .execute();
    });

    this.eventEmitter.emit(DOMAIN_EVENTS.ORG_OWNERSHIP_TRANSFERRED, {
      organizationId: orgId,
      previousOwnerId: currentOwnerId,
      newOwnerId: targetMembership.user_id,
    });

    return ok(undefined);
  }

  async createPersonalOrg(userId: string, userName: string): Promise<OrganizationResponse> {
    const orgName = `${userName}'s Workspace`;
    const result = await this.create({ name: orgName }, userId);
    if (!result.success) {
      // Retry with unique slug
      const retryResult = await this.create(
        { name: `${orgName} ${Date.now().toString(36)}` },
        userId,
      );
      if (!retryResult.success) throw new Error('Failed to create personal organization');
      return retryResult.data;
    }
    return result.data;
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 100);
  }
}
