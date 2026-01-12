// src/auth/strategies/jwt.strategy.ts
import { TokenConfig } from '@/config/token.config';
import { UsersService } from '@/modules/users/users.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
  userId: string;
  username: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly cfs: ConfigService,
    private readonly usersService: UsersService,
  ) {
    const tokenConfig = cfs.get<TokenConfig>('token');
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request): string | null => {
          const cookies = req.cookies as Record<string, string> | undefined;
          return cookies?.accessToken ?? null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: tokenConfig?.access.secret ?? '',
    });
  }

  async validate(payload: { userId: string; email: string; role: string }) {
    const user = await this.usersService.findById(payload.userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return {
      userId: payload.userId,
      email: payload.email,
      roles: [payload.role],
    };
  }
}
