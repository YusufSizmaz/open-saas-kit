import { type ProjectResponse } from '@opensaas/api-contract';
import { type ProjectsTable } from '@opensaas/database';
import { type Selectable } from 'kysely';

type ProjectEntity = Selectable<ProjectsTable>;

export class ProjectMapper {
  static toResponse(entity: ProjectEntity): ProjectResponse {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description,
      isArchived: entity.is_archived,
      createdAt: entity.created_at,
      updatedAt: entity.updated_at,
    };
  }

  static toListResponse(entities: ProjectEntity[]): ProjectResponse[] {
    return entities.map(ProjectMapper.toResponse);
  }
}
