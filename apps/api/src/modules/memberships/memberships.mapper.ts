import { type MemberResponse } from '@opensaas/api-contract';

interface MemberJoinResult {
  id: string;
  user_id: string;
  organization_id: string;
  role: string;
  created_at: Date;
  user_name: string;
  user_email: string;
  user_avatar_url: string | null;
}

export class MembershipMapper {
  static toResponse(entity: MemberJoinResult): MemberResponse {
    return {
      id: entity.id,
      userId: entity.user_id,
      userName: entity.user_name,
      userEmail: entity.user_email,
      userAvatarUrl: entity.user_avatar_url,
      role: entity.role,
      joinedAt: entity.created_at,
    };
  }

  static toListResponse(entities: MemberJoinResult[]): MemberResponse[] {
    return entities.map(MembershipMapper.toResponse);
  }
}
