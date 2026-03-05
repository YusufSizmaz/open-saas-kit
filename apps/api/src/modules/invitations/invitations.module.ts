import { Module } from '@nestjs/common';

import { MembershipsModule } from '../memberships';
import { InvitationsService } from './invitations.service';
import { InvitationsRepository } from './invitations.repository';
import { MembershipsRepository } from '../memberships/memberships.repository';

@Module({
  imports: [MembershipsModule],
  providers: [InvitationsService, InvitationsRepository, MembershipsRepository],
  exports: [InvitationsService],
})
export class InvitationsModule {}
