import { createParamDecorator, ExecutionContext, Injectable, CanActivate, ForbiddenException } from '@nestjs/common';
export type AuthenticatedUser = { userId: string; hospitalId: string; role: string; name: string; email: string };
export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): AuthenticatedUser => context.switchToHttp().getRequest().user);
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    if (context.switchToHttp().getRequest().user?.role !== 'ADMIN') throw new ForbiddenException('Administrator access required');
    return true;
  }
}
