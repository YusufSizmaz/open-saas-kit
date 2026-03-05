import { type OrganizationResponse } from '@opensaas/api-contract';
import { type OrganizationsTable } from '@opensaas/database';
import { type Selectable } from 'kysely';

type OrgEntity = Selectable<OrganizationsTable>;

export class OrganizationMapper {
  static toResponse(entity: OrgEntity): OrganizationResponse {
    return {
      id: entity.id,
      name: entity.name,
      slug: entity.slug,
      logoUrl: entity.logo_url,
      plan: entity.plan,
      createdAt: entity.created_at,
    };
  }

  static toListResponse(entities: OrgEntity[]): OrganizationResponse[] {
    return entities.map(OrganizationMapper.toResponse);
  }
}
