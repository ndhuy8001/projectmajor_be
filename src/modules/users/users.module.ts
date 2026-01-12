// src/modules/users/users.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminUsersController } from './admin-users.controller';
import { EmailService } from './email.service';
import {
  PreSignupOtp,
  PreSignupOtpSchema,
} from './schemas/pre-signup-otp.schema';
import { User, UserSchema } from './schemas/user.shema';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: PreSignupOtp.name, schema: PreSignupOtpSchema },
    ]),
  ],
  controllers: [UsersController, AdminUsersController],
  providers: [UsersService, EmailService],
  exports: [UsersService],
})
export class UsersModule { }
