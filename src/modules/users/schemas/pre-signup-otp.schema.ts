import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PreSignupOtpDocument = HydratedDocument<PreSignupOtp>;

@Schema({ timestamps: true, collection: 'pre-signup-otp' })
export class PreSignupOtp {
  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  otp: string;

  @Prop({ required: true })
  otpExpiresAt: Date;

  @Prop({
    type: String,
    enum: ['signup', 'forgot', 'change-email', 'change-password'],
    required: true,
  })
  type: 'signup' | 'forgot' | 'change-email' | 'change-password';

  @Prop({ default: false })
  isUsed: boolean;

  // Fields for signup type only
  @Prop()
  password?: string; // hashed password

  @Prop()
  username?: string;

  @Prop()
  fullname?: string;
}

export const PreSignupOtpSchema = SchemaFactory.createForClass(PreSignupOtp);

// Compound index for email + type to allow multiple OTPs per email (different types)
PreSignupOtpSchema.index({ email: 1, type: 1 });
// TTL index để tự động xóa OTP đã hết hạn sau 10 phút
PreSignupOtpSchema.index({ otpExpiresAt: 1 }, { expireAfterSeconds: 0 });
