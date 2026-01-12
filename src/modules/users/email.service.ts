import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST', 'smtp.gmail.com'),
      port: this.configService.get<number>('MAIL_PORT', 587),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('MAIL_USER'),
        pass: this.configService.get<string>('MAIL_PASS'),
      },
    });
  }

  async sendOtpEmail(
    email: string,
    otp: string,
    type: 'signup' | 'forgot' | 'change-email' | 'change-password',
  ): Promise<void> {
    const subject =
      type === 'signup'
        ? 'Xác thực email đăng ký tài khoản'
        : type === 'forgot'
          ? 'Đặt lại mật khẩu'
          : type === 'change-email'
            ? 'Xác thực thay đổi email'
            : 'Xác thực thay đổi mật khẩu';

    const html = this.getEmailTemplate(otp, type);

    try {
      await this.transporter.sendMail({
        from: `"${this.configService.get<string>('MAIL_FROM_NAME', 'Project Major')}" <${this.configService.get<string>('MAIL_USER')}>`,
        to: email,
        subject,
        html,
      });
    } catch (error: unknown) {
      // Better error handling for email sending
      if (error && typeof error === 'object' && 'code' in error) {
        const mailError = error as { code?: string; response?: string };
        if (mailError.code === 'EAUTH') {
          throw new Error(
            'Email authentication failed. Please check your MAIL_USER and MAIL_PASS. For Gmail, use App Password instead of regular password.',
          );
        }
      }
      throw error;
    }
  }

  private getEmailTemplate(
    otp: string,
    type: 'signup' | 'forgot' | 'change-email' | 'change-password',
  ): string {
    let title: string;
    let description: string;
    let note: string;

    switch (type) {
      case 'signup':
        title = 'Xác thực email đăng ký tài khoản';
        description =
          'Cảm ơn bạn đã đăng ký tài khoản. Vui lòng sử dụng mã OTP bên dưới để xác thực email của bạn:';
        note =
          'Mã OTP này sẽ hết hạn sau 10 phút. Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.';
        break;
      case 'forgot':
        title = 'Đặt lại mật khẩu';
        description =
          'Bạn đã yêu cầu đặt lại mật khẩu. Vui lòng sử dụng mã OTP bên dưới để tiếp tục:';
        note =
          'Mã OTP này sẽ hết hạn sau 10 phút. Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.';
        break;
      case 'change-email':
        title = 'Xác thực thay đổi email';
        description =
          'Bạn đã yêu cầu thay đổi email. Vui lòng sử dụng mã OTP bên dưới để xác thực email mới:';
        note =
          'Mã OTP này sẽ hết hạn sau 10 phút. Nếu bạn không yêu cầu thay đổi email, vui lòng bỏ qua email này.';
        break;
      case 'change-password':
        title = 'Xác thực thay đổi mật khẩu';
        description =
          'Bạn đã yêu cầu thay đổi mật khẩu. Vui lòng sử dụng mã OTP bên dưới để tiếp tục:';
        note =
          'Mã OTP này sẽ hết hạn sau 10 phút. Nếu bạn không yêu cầu thay đổi mật khẩu, vui lòng bỏ qua email này.';
        break;
    }

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background-color: #f4f4f4;
            padding: 20px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #ffffff;
            padding: 40px 20px;
            text-align: center;
        }
        .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 10px;
        }
        .content {
            padding: 40px 30px;
        }
        .description {
            color: #333333;
            font-size: 16px;
            line-height: 1.6;
            margin-bottom: 30px;
        }
        .otp-container {
            background-color: #f8f9fa;
            border: 2px dashed #667eea;
            border-radius: 8px;
            padding: 30px;
            text-align: center;
            margin: 30px 0;
        }
        .otp-label {
            color: #666666;
            font-size: 14px;
            margin-bottom: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .otp-code {
            font-size: 36px;
            font-weight: 700;
            color: #667eea;
            letter-spacing: 8px;
            font-family: 'Courier New', monospace;
        }
        .note {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            border-radius: 4px;
            margin-top: 30px;
        }
        .note p {
            color: #856404;
            font-size: 14px;
            line-height: 1.5;
            margin: 0;
        }
        .footer {
            background-color: #f8f9fa;
            padding: 20px 30px;
            text-align: center;
            border-top: 1px solid #e9ecef;
        }
        .footer p {
            color: #666666;
            font-size: 12px;
            margin: 5px 0;
        }
        .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #667eea;
            color: #ffffff;
            text-decoration: none;
            border-radius: 5px;
            margin-top: 20px;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${title}</h1>
        </div>
        <div class="content">
            <p class="description">${description}</p>
            <div class="otp-container">
                <div class="otp-label">Mã xác thực OTP</div>
                <div class="otp-code">${otp}</div>
            </div>
            <div class="note">
                <p><strong>Lưu ý:</strong> ${note}</p>
            </div>
        </div>
        <div class="footer">
            <p><strong>Project Major</strong></p>
            <p>Email này được gửi tự động, vui lòng không trả lời.</p>
        </div>
    </div>
</body>
</html>
    `;
  }
}
