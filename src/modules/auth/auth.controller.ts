// src/auth/auth.controller.ts
import { Cookies } from '@/common/decorators/cookies.decorator';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { Public } from '@/common/decorators/public.decorator';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import type { GoogleAuthRequest } from '@/common/interfaces/googleUser';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { CookieService } from './cookie.service';
import { LoginRequestDto } from './dto/login-request.dto';
import { SignupRequestDto } from './dto/signup-request.dto';
import { VerifySignupOtpDto } from './dto/verify-signup-otp.dto';
import type { JwtPayload } from './strategies/jwt.strategy';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cookieService: CookieService,
  ) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@CurrentUser() currUser: JwtPayload) {
    const user = await this.authService.getUserProfile(currUser.userId);
    return { user };
  }

  @Public()
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {}
  @Public()
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleLogin(@Req() req: GoogleAuthRequest, @Res() res: Response) {
    const { accessToken, refreshToken } = await this.authService.googleLogin(
      req.user,
    );

    this.cookieService.setAuthCookies(res, accessToken, refreshToken);

    return res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  }
  // @Public()
  // @Get('google/callback')
  // @UseGuards(AuthGuard('google'))
  // @Redirect()
  // async googleLogin(
  //   @Req() req: GoogleAuthRequest,
  //   @Res({ passthrough: true }) res: Response,
  // ) {
  //   const { accessToken, refreshToken } = await this.authService.googleLogin(
  //     req.user,
  //   );

  //   this.cookieService.setAuthCookies(res, accessToken, refreshToken);

  //   return {
  //     url: `${process.env.FRONTEND_URL}/dashboard`,
  //     statusCode: 302,
  //   };
  // }

  @Public()
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  async signup(
    @Body()
    signupDto: SignupRequestDto,
  ) {
    const result = await this.authService.signup(signupDto);
    return result;
  }

  @Public()
  @Post('verify-signup-otp')
  @HttpCode(HttpStatus.OK)
  async verifySignupOtp(
    @Body() verifyOtpDto: VerifySignupOtpDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.verifySignupOtp(verifyOtpDto);

    this.cookieService.setAuthCookies(res, accessToken, refreshToken);

    return {
      message: 'Email verified. Account activated successfully.',
      accessToken,
      refreshToken,
      user,
    };
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginRequestDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.login(loginDto);

    this.cookieService.setAuthCookies(res, accessToken, refreshToken);

    return { message: 'Login successful', user };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Cookies('refreshToken') refreshToken: string) {
    const tokens = await this.authService.refreshTokens(refreshToken);
    return { message: 'Token refreshed', ...tokens };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) res: Response) {
    this.cookieService.clearAuthCookies(res);
    return { message: 'Logout successful' };
  }
}
