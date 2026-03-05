import { Injectable, Inject } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Kysely } from 'kysely';
import { Database } from '@opensaas/database';
import { type UserResponse, type UpdateUserInput } from '@opensaas/api-contract';
import { type Result, ok, err, type AppError } from '@opensaas/shared';
import bcrypt from 'bcrypt';
import { BCRYPT_COST_FACTOR } from '@opensaas/shared';

import { DATABASE_TOKEN } from '../../common/tokens';
import { DOMAIN_EVENTS, UserDeletedEvent } from '../../common/events/domain-events';
import { UsersRepository, type UpdateUserData } from './users.repository';
import { UserMapper } from './users.mapper';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepo: UsersRepository,
    @Inject(DATABASE_TOKEN) private readonly db: Kysely<Database>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async findById(id: string): Promise<Result<UserResponse, AppError>> {
    const user = await this.usersRepo.findById(id);
    if (!user) {
      return err({ code: 'NOT_FOUND', message: 'User not found' });
    }
    return ok(UserMapper.toResponse(user));
  }

  async findByEmail(email: string) {
    return this.usersRepo.findByEmail(email);
  }

  async update(
    id: string,
    input: UpdateUserInput,
  ): Promise<Result<UserResponse, AppError>> {
    const data: UpdateUserData = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.avatarUrl !== undefined) data.avatar_url = input.avatarUrl;

    const user = await this.usersRepo.update(id, data);
    return ok(UserMapper.toResponse(user));
  }

  async changePassword(
    id: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<Result<void, AppError>> {
    const user = await this.usersRepo.findByIdOrThrow(id);
    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) {
      return err({ code: 'UNAUTHORIZED', message: 'Current password is incorrect' });
    }

    const newHash = await bcrypt.hash(newPassword, BCRYPT_COST_FACTOR);
    await this.usersRepo.update(id, { password_hash: newHash });
    return ok(undefined);
  }

  async deleteAccount(
    id: string,
    password: string,
  ): Promise<Result<void, AppError>> {
    const user = await this.usersRepo.findByIdOrThrow(id);
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return err({ code: 'UNAUTHORIZED', message: 'Invalid password' });
    }

    // GDPR cascade deletion flow
    await this.db.transaction().execute(async (trx) => {
      // 1. Soft delete user
      await this.usersRepo.softDelete(id, id, trx);

      // 2. Revoke all active sessions
      await trx
        .deleteFrom('sessions')
        .where('user_id', '=', id)
        .execute();

      // 3. Revoke all API keys from user's organizations
      const memberships = await trx
        .selectFrom('memberships')
        .where('user_id', '=', id)
        .select(['organization_id'])
        .execute();

      // 4. Remove from all organizations (soft-delete memberships)
      await trx
        .deleteFrom('memberships')
        .where('user_id', '=', id)
        .execute();
    });

    // 5. Emit event for background processing (cancel subs, send confirmation email, schedule 30-day purge)
    this.eventEmitter.emit(
      DOMAIN_EVENTS.USER_DELETED,
      new UserDeletedEvent(id, user.email),
    );

    return ok(undefined);
  }
}
