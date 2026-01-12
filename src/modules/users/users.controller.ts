import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { Public } from '@/common/decorators/public.decorator';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  SendChangeEmailOtpDto,
  VerifyChangeEmailOtpDto,
} from './dto/change-email.dto';
import { VerifyChangePasswordOtpDto } from './dto/change-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@CurrentUser('userId') userId: string) {
    return this.usersService.findById(userId);
  }

  // 1. Cập nhật profile (protected)
  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateProfile(
    @CurrentUser('userId') userId: string,
    @Body() updateDto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(userId, updateDto);
  }

  @Public()
  @Post('forgot-password')
  async forgotPassword(@Body() dto: SendOtpDto) {
    await this.usersService.sendOtp(dto.email, 'forgot');
    return { message: 'OTP sent to email' };
  }

  @Public()
  @Post('send-verification-otp')
  async sendVerificationOtp(@Body() dto: SendOtpDto) {
    await this.usersService.sendOtp(dto.email, 'signup');
    return { message: 'Verification OTP sent' };
  }

  @Public()
  @Post('verify-otp')
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    await this.usersService.verifyOtp(dto.email, dto.otp);
    return { message: 'Email verified successfully' };
  }

  @Public()
  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.usersService.resetPassword(dto.email, dto.otp, dto.newPassword);
    return { message: 'Password reset successfully' };
  }

  // Change email with OTP
  @UseGuards(JwtAuthGuard)
  @Post('send-change-email-otp')
  async sendChangeEmailOtp(
    @CurrentUser('userId') userId: string,
    @Body() dto: SendChangeEmailOtpDto,
  ) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.usersService.sendOtp(
      user.email,
      'change-email',
      undefined,
      dto.newEmail,
    );
    return { message: 'OTP sent to new email address' };
  }

  @UseGuards(JwtAuthGuard)
  @Post('verify-change-email')
  async verifyChangeEmail(
    @CurrentUser('userId') userId: string,
    @Body() dto: VerifyChangeEmailOtpDto,
  ) {
    const user = await this.usersService.changeEmail(
      userId,
      dto.newEmail,
      dto.otp,
    );
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user.toObject();
    return {
      message: 'Email changed successfully',
      user: userWithoutPassword,
    };
  }

  // Change password with OTP
  @UseGuards(JwtAuthGuard)
  @Post('send-change-password-otp')
  async sendChangePasswordOtp(@CurrentUser('userId') userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.usersService.sendOtp(user.email, 'change-password');
    return { message: 'OTP sent to your email address' };
  }

  @UseGuards(JwtAuthGuard)
  @Post('verify-change-password')
  async verifyChangePassword(
    @CurrentUser('userId') userId: string,
    @Body() dto: VerifyChangePasswordOtpDto,
  ) {
    await this.usersService.changePassword(userId, dto.otp, dto.newPassword);
    return { message: 'Password changed successfully' };
  }

  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}
