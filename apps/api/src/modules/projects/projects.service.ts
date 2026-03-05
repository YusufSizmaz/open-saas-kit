import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  type ProjectResponse,
  type CreateProjectInput,
  type UpdateProjectInput,
  type PaginationInput,
  type PaginatedResponse,
} from '@opensaas/api-contract';
import { type Result, ok, err, type AppError, PLAN_LIMITS } from '@opensaas/shared';

import { DOMAIN_EVENTS } from '../../common/events/domain-events';
import { ProjectsRepository } from './projects.repository';
import { ProjectMapper } from './projects.mapper';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly projectsRepo: ProjectsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async list(
    orgId: string,
    pagination: PaginationInput,
  ): Promise<PaginatedResponse<ProjectResponse>> {
    const result = await this.projectsRepo.listByOrg(orgId, pagination);
    return {
      items: ProjectMapper.toListResponse(result.items as any),
      nextCursor: result.nextCursor,
      previousCursor: result.previousCursor,
      hasMore: result.hasMore,
    };
  }

  async findById(id: string): Promise<Result<ProjectResponse, AppError>> {
    const project = await this.projectsRepo.findById(id);
    if (!project) {
      return err({ code: 'NOT_FOUND', message: 'Project not found' });
    }
    return ok(ProjectMapper.toResponse(project));
  }

  async create(
    orgId: string,
    input: CreateProjectInput,
    userId: string,
    orgPlan: string,
  ): Promise<Result<ProjectResponse, AppError>> {
    // Check plan limits
    const currentCount = await this.projectsRepo.countByOrg(orgId);
    const limits = PLAN_LIMITS[orgPlan as keyof typeof PLAN_LIMITS];
    if (limits && currentCount >= limits.maxProjects) {
      return err({
        code: 'PLAN_LIMIT_EXCEEDED',
        message: `Plan allows max ${limits.maxProjects} projects`,
      });
    }

    const project = await this.projectsRepo.create({
      organization_id: orgId,
      name: input.name,
      description: input.description ?? null,
    });

    this.eventEmitter.emit(DOMAIN_EVENTS.ORG_CREATED, {
      projectId: project.id,
      organizationId: orgId,
      createdBy: userId,
    });

    return ok(ProjectMapper.toResponse(project));
  }

  async update(
    id: string,
    input: UpdateProjectInput,
  ): Promise<Result<ProjectResponse, AppError>> {
    const data: Record<string, unknown> = {};
    if (input.name !== undefined) data['name'] = input.name;
    if (input.description !== undefined) data['description'] = input.description;

    const project = await this.projectsRepo.update(id, data);
    return ok(ProjectMapper.toResponse(project));
  }

  async archive(id: string): Promise<Result<ProjectResponse, AppError>> {
    const project = await this.projectsRepo.update(id, { is_archived: true });
    return ok(ProjectMapper.toResponse(project));
  }

  async delete(
    id: string,
    userId: string,
  ): Promise<Result<void, AppError>> {
    await this.projectsRepo.softDelete(id, userId);
    return ok(undefined);
  }
}
