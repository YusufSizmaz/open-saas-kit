import { Module } from '@nestjs/common';

import { UsersModule } from '../users';
import { AuthService } from './auth.service';
import { SessionsRepository } from './sessions.repository';
import { UsersRepository } from '../users/users.repository';

@Module({
  imports: [UsersModule],
  providers: [AuthService, SessionsRepository, UsersRepository],
  exports: [AuthService],
})
export class AuthModule {}
