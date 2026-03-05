import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

/**
 * Impersonation guard: allows super-admins to act as another user.
 * Header: x-impersonate-user-id
 *
 * The original admin identity is preserved in request.impersonator for audit logging.
 * All impersonated actions are logged via domain events.
 */
@Injectable()
export class ImpersonationGuard implements CanActivate {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const impersonateUserId = request.headers['x-impersonate-user-id'] as string | undefined;

    if (!impersonateUserId) return true;

    // Only super-admins can impersonate
    const currentUser = request.user;
    if (!currentUser || currentUser.role !== 'super_admin') {
      throw new ForbiddenException('Only super admins can impersonate users');
    }

    // Store original identity for audit
    request.impersonator = {
      id: currentUser.id,
      email: currentUser.email,
    };

    // Log impersonation event
    this.eventEmitter.emit('security.impersonation_started', {
      impersonatorId: currentUser.id,
      targetUserId: impersonateUserId,
      ipAddress: request.ip,
      timestamp: new Date(),
    });

    // Override user context
    request.user = {
      ...request.user,
      id: impersonateUserId,
      isImpersonated: true,
    };

    return true;
  }
}
