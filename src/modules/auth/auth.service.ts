import type { GoogleAuthRequest } from '@/common/interfaces/googleUser';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { User } from '../users/schemas/user.shema';
import { UsersService } from '../users/users.service';
import { LoginRequestDto } from './dto/login-request.dto';
import { SignupRequestDto } from './dto/signup-request.dto';
import { VerifySignupOtpDto } from './dto/verify-signup-otp.dto';

interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private configService: ConfigService,
  ) {}

  async signup(signupDto: SignupRequestDto) {
    // Hash password
    const hashedPassword = await bcrypt.hash(signupDto.password, 10);

    // Send OTP with signup data (user will be created after OTP verification)
    await this.usersService.sendOtp(signupDto.email, 'signup', {
      password: hashedPassword,
      username: signupDto.username,
      fullname: signupDto.fullname,
    });

    return {
      message: 'OTP sent to your email. Please verify to complete signup.',
    };
  }

  async verifySignupOtp(dto: VerifySignupOtpDto) {
    const user = await this.usersService.verifyOtp(dto.email, dto.otp);

    const tokens = await this.generateTokens(
      user._id.toString(),
      user.email,
      user.role,
    );

    // Convert Mongoose document to plain object and remove password
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user.toObject();

    return {
      ...tokens,
      user: userWithoutPassword,
      message: 'Email verified. Account activated successfully.',
    };
  }

  async login(loginDto: LoginRequestDto) {
    const user = await this.usersService.findByEmailWithPassword(
      loginDto.email,
    );

    if (
      !user ||
      !user.password ||
      !(await bcrypt.compare(loginDto.password, user.password))
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(
      user._id.toString(),
      user.email,
      user.role,
    );

    // Convert Mongoose document to plain object and remove password
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user.toObject();

    return {
      ...tokens,
      user: userWithoutPassword,
    };
  }

  async googleLogin(googleUser: GoogleAuthRequest['user']) {
    let user = await this.usersService.findByEmail(googleUser.email || '');

    if (!user) {
      user = await this.usersService.createUser({
        email: googleUser.email || '',
        username: googleUser.email?.split('@')[0] || '',
        fullname: `${googleUser.firstName} ${googleUser.lastName}`.trim(),
        password: undefined,
        provider: 'google',
        providerId: googleUser.googleId,
        isEmailVerified: true,
        profile: {
          fullname: `${googleUser.firstName} ${googleUser.lastName}`.trim(),
          avatar: googleUser.picture || '',
          bio: '',
        },
      });
    }

    return this.generateTokens(user._id.toString(), user.email, user.role);
  }

  async refreshTokens(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('No refresh token provided');
    }

    try {
      const payload = await this.jwtService.verifyAsync<TokenPayload>(
        refreshToken,
        {
          secret: this.configService.get<string>('REFRESH_TOKEN_SECRET', ''),
        },
      );

      return this.generateTokens(payload.userId, payload.email, payload.role);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getUserProfile(userId: string): Promise<Omit<User, 'password'>> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  private async generateTokens(userId: string, email: string, role: string) {
    const payload = { userId, email, role };

    const accessSecret = this.configService.get<string>(
      'ACCESS_TOKEN_SECRET',
      '',
    );
    const refreshSecret = this.configService.get<string>(
      'REFRESH_TOKEN_SECRET',
      '',
    );
    const accessExpires = this.configService.get<string>(
      'ACCESS_TOKEN_EXPIRES',
      '15m',
    );
    const refreshExpires = this.configService.get<string>(
      'REFRESH_TOKEN_EXPIRES',
      '7d',
    );

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: accessSecret,
        expiresIn: accessExpires,
      }),
      this.jwtService.signAsync(payload, {
        secret: refreshSecret,
        expiresIn: refreshExpires,
      }),
    ]);

    return { accessToken, refreshToken };
  }
}
