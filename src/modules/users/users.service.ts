import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { FilterQuery, isValidObjectId, Model } from 'mongoose';
import {
    CreateGoogleUserDto,
    SignupRequestDto,
} from '../auth/dto/signup-request.dto';
import { AdminUserQueryDto } from './dto/admin-user-query.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { EmailService } from './email.service';
import {
    PreSignupOtp,
    PreSignupOtpDocument,
} from './schemas/pre-signup-otp.schema';
import { User, UserDocument } from './schemas/user.shema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(PreSignupOtp.name)
    private preSignupOtpModel: Model<PreSignupOtpDocument>,
    private emailService: EmailService,
  ) {}

  async createUser(
    signupDto: SignupRequestDto | CreateGoogleUserDto,
  ): Promise<UserDocument> {
    try {
      return await this.userModel.create(signupDto);
    } catch (error: unknown) {
      // Handle duplicate email error from MongoDB unique constraint
      if (error && typeof error === 'object') {
        const mongoError = error as {
          code?: number;
          keyPattern?: { email?: unknown };
        };
        if (mongoError.code === 11000 && mongoError.keyPattern?.email) {
          throw new ConflictException('Email already registered');
        }
      }
      throw error;
    }
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).select('+password').exec();
  }

  async findById(id: string): Promise<Omit<User, 'password'> | null> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userModel
      .findById(id)
      .lean()
      .select('-password -__v')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user as Omit<User, 'password'>;
  }

  async updateProfile(
    userId: string,
    updateDto: UpdateProfileDto,
  ): Promise<UserDocument> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Change email
    if (updateDto.email && updateDto.email !== user.email) {
      const existing = await this.findByEmail(updateDto.email);
      if (existing) {
        throw new ConflictException('Email already in use');
      }
      user.email = updateDto.email;
      user.isEmailVerified = false;
    }

    // Change username
    if (updateDto.username) {
      user.username = updateDto.username;
    }

    // Change fullname
    if (updateDto.fullname) {
      user.profile.fullname = updateDto.fullname;
    }

    // Change password
    if (updateDto.newPassword) {
      if (!updateDto.currentPassword) {
        throw new BadRequestException(
          'Current password required to change password',
        );
      }

      if (!user.password) {
        throw new BadRequestException(
          'Cannot change password for social login account',
        );
      }

      const isMatch = await bcrypt.compare(
        updateDto.currentPassword,
        user.password,
      );
      if (!isMatch) {
        throw new UnauthorizedException('Current password incorrect');
      }

      user.password = await bcrypt.hash(updateDto.newPassword, 10);
    }

    return user.save();
  }

  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async sendOtp(
    email: string,
    type: 'signup' | 'forgot' | 'change-email' | 'change-password',
    signupData?: {
      password: string; // hashed password
      username: string;
      fullname: string;
    },
    newEmail?: string, // For change-email type
  ): Promise<void> {
    // For 'forgot' type, check if user exists
    if (type === 'forgot') {
      const user = await this.findByEmail(email);
      if (!user) {
        throw new NotFoundException('Email not found');
      }
    }

    // For 'signup' type, check if email already exists
    if (type === 'signup') {
      const existingUser = await this.findByEmail(email);
      if (existingUser) {
        throw new ConflictException('Email already registered');
      }
    }

    // For 'change-email' type, check if new email already exists
    if (type === 'change-email' && newEmail) {
      const existingUser = await this.findByEmail(newEmail);
      if (existingUser) {
        throw new ConflictException('Email already in use');
      }
      if (newEmail === email) {
        throw new BadRequestException(
          'New email must be different from current email',
        );
      }
    }

    // For 'change-email' and 'change-password', check if user exists
    if (type === 'change-email' || type === 'change-password') {
      const user = await this.findByEmail(email);
      if (!user) {
        throw new NotFoundException('User not found');
      }
    }

    const otp = this.generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Prepare update data
    const updateData: Partial<PreSignupOtp> = {
      email: type === 'change-email' && newEmail ? newEmail : email,
      otp,
      otpExpiresAt: expiresAt,
      type,
      isUsed: false,
    };

    // Add signup data if provided
    if (type === 'signup' && signupData) {
      updateData.password = signupData.password;
      updateData.username = signupData.username;
      updateData.fullname = signupData.fullname;
    }

    // For change-email, store both current and new email
    if (type === 'change-email' && newEmail) {
      // Store new email in the email field, and we'll use it to find the record
      // The actual user email will be passed separately
    }

    // Save or update OTP in pre-signup-otp collection
    // For change-email, use newEmail as the key
    const queryKey =
      type === 'change-email' && newEmail
        ? { email: newEmail, type }
        : { email, type };
    await this.preSignupOtpModel.findOneAndUpdate(queryKey, updateData, {
      upsert: true,
      new: true,
    });

    // Send OTP email - for change-email, send to new email
    const emailToSend = type === 'change-email' && newEmail ? newEmail : email;
    await this.emailService.sendOtpEmail(emailToSend, otp, type);
  }

  async changeEmail(
    userId: string,
    newEmail: string,
    otp: string,
  ): Promise<UserDocument> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Find OTP record for change-email
    const otpRecord = await this.preSignupOtpModel.findOne({
      email: newEmail,
      otp,
      isUsed: false,
      type: 'change-email',
    });

    if (!otpRecord || otpRecord.otpExpiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    // Check if new email already exists
    const existingUser = await this.findByEmail(newEmail);
    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    // Update email
    user.email = newEmail;
    user.isEmailVerified = true;

    // Delete OTP record
    await this.preSignupOtpModel.deleteOne({ _id: otpRecord._id });

    return user.save();
  }

  async changePassword(
    userId: string,
    otp: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.password) {
      throw new BadRequestException(
        'Cannot change password for social login account',
      );
    }

    // Find OTP record for change-password
    const otpRecord = await this.preSignupOtpModel.findOne({
      email: user.email,
      otp,
      isUsed: false,
      type: 'change-password',
    });

    if (!otpRecord || otpRecord.otpExpiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    // Update password
    user.password = await bcrypt.hash(newPassword, 10);

    // Delete OTP record
    await this.preSignupOtpModel.deleteOne({ _id: otpRecord._id });

    await user.save();
  }

  async verifyOtp(email: string, otp: string): Promise<UserDocument> {
    // Find OTP in pre-signup-otp collection
    const otpRecord = await this.preSignupOtpModel.findOne({
      email,
      otp,
      isUsed: false,
    });

    if (!otpRecord || otpRecord.otpExpiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    if (otpRecord.type === 'signup') {
      // Create user from signup data
      if (!otpRecord.password || !otpRecord.username || !otpRecord.fullname) {
        throw new BadRequestException('Invalid signup data');
      }

      // Check if user already exists (race condition protection)
      const existingUser = await this.findByEmail(email);
      if (existingUser) {
        throw new ConflictException('Email already registered');
      }

      // Create new user with proper format
      const newUser = await this.createUser({
        email,
        username: otpRecord.username,
        fullname: otpRecord.fullname,
        password: otpRecord.password,
        isEmailVerified: true,
        provider: 'local',
        profile: {
          fullname: otpRecord.fullname,
          avatar: '',
          bio: '',
        },
      });

      // Delete OTP record after successful signup
      await this.preSignupOtpModel.deleteOne({ _id: otpRecord._id });

      return newUser;
    } else {
      // For 'forgot' type, just verify email
      const user = await this.findByEmail(email);
      if (!user) {
        throw new NotFoundException('User not found');
      }
      user.isEmailVerified = true;
      await user.save();

      // Delete OTP record after successful verification
      await this.preSignupOtpModel.deleteOne({ _id: otpRecord._id });

      return user;
    }
  }

  async resetPassword(
    email: string,
    otp: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Find OTP in pre-signup-otp collection
    const otpRecord = await this.preSignupOtpModel.findOne({
      email,
      otp,
      isUsed: false,
      type: 'forgot',
    });

    if (!otpRecord || otpRecord.otpExpiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    // Update password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    // Delete OTP record after successful password reset
    await this.preSignupOtpModel.deleteOne({ _id: otpRecord._id });
  }

  async findAllAdmin(query: AdminUserQueryDto) {
    const { page = 1, limit = 12, q, sortBy = 'createdAt', sortOrder = 'desc' } = query;
    const skip = (page - 1) * limit;

    const filters: FilterQuery<UserDocument> = {};
    if (q) {
      filters.$or = [
        { username: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { 'profile.fullname': { $regex: q, $options: 'i' } },
      ];
    }

    const sort: any = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [users, total] = await Promise.all([
      this.userModel
        .find(filters)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select('-password -__v')
        .exec(),
      this.userModel.countDocuments(filters).exec(),
    ]);

    return {
      data: users,
      pagination: {
        currentPage: page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async adminUpdateUser(id: string, updateDto: any): Promise<UserDocument> {
    const user = await this.userModel.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (updateDto.password) {
      updateDto.password = await bcrypt.hash(updateDto.password, 10);
    }

    Object.assign(user, updateDto);
    return user.save();
  }

  async adminDeleteUser(id: string): Promise<void> {
    const result = await this.userModel.deleteOne({ _id: id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException('User not found');
    }
  }
}
