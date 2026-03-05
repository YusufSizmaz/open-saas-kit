import { type ApiKeyResponse, type ApiKeyCreatedResponse } from '@opensaas/api-contract';
import { type ApiKeysTable } from '@opensaas/database';
import { type Selectable } from 'kysely';

type ApiKeyEntity = Selectable<ApiKeysTable>;

export class ApiKeyMapper {
  static toResponse(entity: ApiKeyEntity): ApiKeyResponse {
    return {
      id: entity.id,
      name: entity.name,
      keyPrefix: entity.key_prefix,
      lastUsedAt: entity.last_used_at,
      expiresAt: entity.expires_at,
      createdAt: entity.created_at,
    };
  }

  static toCreatedResponse(entity: ApiKeyEntity, fullKey: string): ApiKeyCreatedResponse {
    return {
      ...ApiKeyMapper.toResponse(entity),
      key: fullKey,
    };
  }

  static toListResponse(entities: ApiKeyEntity[]): ApiKeyResponse[] {
    return entities.map(ApiKeyMapper.toResponse);
  }
}
