// src/modules/auth/dto/SignupRequest.dto.ts
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class SignupRequestDto {
  @IsNotEmpty({ message: 'Fullname is required' })
  fullname: string;

  @IsNotEmpty({ message: 'Username is required' })
  username: string;

  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;
}

export class CreateGoogleUserDto {
  email: string;
  username: string;
  fullname: string;
  password?: string;
  provider: string;
  providerId: string;
  isEmailVerified: boolean;
  profile: {
    fullname: string;
    avatar: string;
    bio: string;
  };
}
