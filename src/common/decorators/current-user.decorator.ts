import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Custom decorator: pulls the authenticated user (set by JwtStrategy) out of the request.
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest().user;
});
