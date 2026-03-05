import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

import { ApiKeysService } from '../../modules/api-keys/api-keys.service';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly apiKeysService: ApiKeysService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer osk_')) {
      return false;
    }

    const apiKey = authHeader.slice(7); // Remove "Bearer "
    const result = await this.apiKeysService.validateKey(apiKey);

    if (!result.success) {
      throw new UnauthorizedException(result.error.message);
    }

    // Attach org context to request
    request.organizationId = result.data.organizationId;
    request.apiKeyId = result.data.apiKeyId;
    return true;
  }
}
