import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtAuthRequest } from '../interfaces/jwtAuthRequest';

export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<JwtAuthRequest>();
    const user = request.user;
    
    // If a specific field is requested, return that field
    return data ? user?.[data] : user;
  },
);
