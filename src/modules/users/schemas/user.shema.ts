// import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
// import { Document } from 'mongoose';

// @Schema({ timestamps: true })
// export class User extends Document {
//   @Prop({ required: true })
//   username: string;

//   @Prop({ required: false, select: false })
//   password?: string;

//   @Prop({ required: true, unique: true })
//   email: string;

//   @Prop({ type: String, enum: ['google', 'local'], default: 'local' })
//   provider: string;

//   @Prop({ default: null })
//   providerId: string | null;

//   @Prop({ default: false })
//   isEmailVerified: boolean;

//   @Prop({ type: String, enum: ['user', 'admin'], default: 'user' })
//   role: string;

//   @Prop({
//     type: {
//       fullname: { type: String, default: '' },
//       avatar: { type: String, default: '' },
//       bio: { type: String, default: '' },
//     },
//     default: {},
//   })
//   profile: {
//     fullname: string;
//     avatar: string;
//     bio: string;
//   };

//   @Prop()
//   otp?: string;

//   @Prop()
//   otpExpiresAt?: Date;

//   @Prop({ default: false })
//   isTemp?: boolean;
// }

// export const UserSchema = SchemaFactory.createForClass(User);
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  username: string;

  @Prop({ required: false, select: false })
  password?: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ type: String, enum: ['google', 'local'], default: 'local' })
  provider: string;

  @Prop()
  providerId?: string;

  @Prop({ default: false })
  isEmailVerified: boolean;

  @Prop({ type: String, enum: ['user', 'admin'], default: 'user' })
  role: string;

  @Prop({
    type: {
      fullname: { type: String, default: '' },
      avatar: { type: String, default: '' },
      bio: { type: String, default: '' },
    },
    default: {},
  })
  profile: {
    fullname: string;
    avatar: string;
    bio: string;
  };

  @Prop()
  otp?: string;

  @Prop()
  otpExpiresAt?: Date;

  @Prop({ default: false })
  isTemp?: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
