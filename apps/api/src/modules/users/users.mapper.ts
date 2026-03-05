import { type UserResponse } from '@opensaas/api-contract';
import { type UsersTable } from '@opensaas/database';
import { type Selectable } from 'kysely';

type UserEntity = Selectable<UsersTable>;

export class UserMapper {
  static toResponse(entity: UserEntity): UserResponse {
    return {
      id: entity.id,
      email: entity.email,
      name: entity.name,
      avatarUrl: entity.avatar_url,
      emailVerified: !!entity.email_verified_at,
      twoFactorEnabled: !!entity.totp_enabled_at,
      createdAt: entity.created_at,
    };
  }

  static toListResponse(entities: UserEntity[]): UserResponse[] {
    return entities.map(UserMapper.toResponse);
  }
}
