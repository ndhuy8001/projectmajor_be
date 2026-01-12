import { IsString, Length, MinLength } from 'class-validator';

export class SendChangePasswordOtpDto {
  // No body needed, OTP will be sent to user's current email
}

export class VerifyChangePasswordOtpDto {
  @IsString()
  @Length(6, 6)
  otp: string;

  @IsString()
  @MinLength(6)
  newPassword: string;
}
