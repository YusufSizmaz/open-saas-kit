import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import crypto from 'node:crypto';
import {
  type ApiKeyResponse,
  type ApiKeyCreatedResponse,
  type CreateApiKeyInput,
} from '@opensaas/api-contract';
import {
  type Result,
  ok,
  err,
  type AppError,
  API_KEY_PREFIX,
  PLAN_LIMITS,
} from '@opensaas/shared';

import {
  DOMAIN_EVENTS,
  ApiKeyCreatedEvent,
  ApiKeyRevokedEvent,
} from '../../common/events/domain-events';
import { ApiKeysRepository } from './api-keys.repository';
import { ApiKeyMapper } from './api-keys.mapper';

@Injectable()
export class ApiKeysService {
  constructor(
    private readonly apiKeysRepo: ApiKeysRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async list(orgId: string): Promise<ApiKeyResponse[]> {
    const keys = await this.apiKeysRepo.listByOrg(orgId);
    return ApiKeyMapper.toListResponse(keys);
  }

  async create(
    orgId: string,
    input: CreateApiKeyInput,
    userId: string,
    orgPlan: string,
  ): Promise<Result<ApiKeyCreatedResponse, AppError>> {
    // Check plan limits
    const currentCount = await this.apiKeysRepo.countByOrg(orgId);
    const limits = PLAN_LIMITS[orgPlan as keyof typeof PLAN_LIMITS];
    if (limits && currentCount >= limits.maxApiKeys) {
      return err({
        code: 'PLAN_LIMIT_EXCEEDED',
        message: `Plan allows max ${limits.maxApiKeys} API keys`,
      });
    }

    // Generate key: osk_ + 32 random bytes hex
    const rawKey = crypto.randomBytes(32).toString('hex');
    const fullKey = `${API_KEY_PREFIX}${rawKey}`;
    const keyHash = crypto.createHash('sha256').update(fullKey).digest('hex');
    const keyPrefix = fullKey.substring(0, 10);

    const apiKey = await this.apiKeysRepo.create({
      organization_id: orgId,
      name: input.name,
      key_hash: keyHash,
      key_prefix: keyPrefix,
      expires_at: input.expiresAt ?? null,
    });

    this.eventEmitter.emit(
      DOMAIN_EVENTS.API_KEY_CREATED,
      new ApiKeyCreatedEvent(apiKey.id, orgId, userId),
    );

    return ok(ApiKeyMapper.toCreatedResponse(apiKey, fullKey));
  }

  async revoke(
    id: string,
    orgId: string,
    userId: string,
  ): Promise<Result<void, AppError>> {
    const key = await this.apiKeysRepo.findById(id);
    if (!key || key.organization_id !== orgId) {
      return err({ code: 'NOT_FOUND', message: 'API key not found' });
    }

    await this.apiKeysRepo.revoke(id);

    this.eventEmitter.emit(
      DOMAIN_EVENTS.API_KEY_REVOKED,
      new ApiKeyRevokedEvent(id, orgId, userId),
    );

    return ok(undefined);
  }

  async validateKey(
    rawKey: string,
  ): Promise<Result<{ organizationId: string; apiKeyId: string }, AppError>> {
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');
    const apiKey = await this.apiKeysRepo.findByKeyHash(keyHash);

    if (!apiKey) {
      return err({ code: 'UNAUTHORIZED', message: 'Invalid API key' });
    }

    // Check expiry
    if (apiKey.expires_at && apiKey.expires_at < new Date()) {
      return err({ code: 'UNAUTHORIZED', message: 'API key has expired' });
    }

    // Update last used (fire and forget)
    this.apiKeysRepo.updateLastUsed(apiKey.id).catch(() => {});

    return ok({
      organizationId: apiKey.organization_id,
      apiKeyId: apiKey.id,
    });
  }
}
