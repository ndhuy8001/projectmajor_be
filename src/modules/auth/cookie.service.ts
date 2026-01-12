import { TokenConfig } from '@/config/token.config';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CookieOptions, Response } from 'express';

@Injectable()
export class CookieService {
  private readonly isProduction: boolean;
  constructor(private readonly configService: ConfigService) {
    this.isProduction = this.configService.get('NODE_ENV') === 'production';
  }
  private getBaseCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: this.isProduction ? 'strict' : 'lax',
      path: '/',
    };
  }

  setAuthCookies(
    res: Response,
    accessToken: string,
    refreshToken: string,
  ): void {
    const tokenConfig = this.configService.get<TokenConfig>('token');

    if (!tokenConfig) {
      throw new Error('Token config not found');
    }

    const baseOptions = this.getBaseCookieOptions();

    res.cookie('accessToken', accessToken, {
      ...baseOptions,
      maxAge: tokenConfig.access.expiresMs,
    });

    res.cookie('refreshToken', refreshToken, {
      ...baseOptions,
      maxAge: tokenConfig.refresh.expiresMs,
    });
  }

  clearAuthCookies(res: Response): void {
    const baseOptions = this.getBaseCookieOptions();
    res.clearCookie('accessToken', baseOptions);
    res.clearCookie('refreshToken', baseOptions);
  }
}
