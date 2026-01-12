import { IsEmail, IsString, Length } from 'class-validator';

export class SendChangeEmailOtpDto {
  @IsEmail()
  newEmail: string;
}

export class VerifyChangeEmailOtpDto {
  @IsEmail()
  newEmail: string;

  @IsString()
  @Length(6, 6)
  otp: string;
}
