import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type OtpContext = 'register' | 'login';

interface OtpEntry {
  code: string;
  expiresAt: Date;
  context: OtpContext;
  meta?: Record<string, any>;
}

@Injectable()
export class SmsOtpService {
  private readonly logger = new Logger(SmsOtpService.name);
  private readonly otpStore = new Map<string, OtpEntry>();

  constructor(private readonly configService: ConfigService) {}

  async sendOtp(
    phone: string,
    context: OtpContext,
    meta?: Record<string, any>,
  ) {
    const normalizedPhone = this.normalizePhone(phone);
    const code = this.generateCode();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    this.otpStore.set(normalizedPhone, { code, expiresAt, context, meta });

    this.logger.warn(`OTP Demo Mode - phone: ${normalizedPhone} code: ${code}`);

    return {
      success: true,
      message: 'Verification code sent successfully',
      phone: normalizedPhone,
      expiresInSeconds: 300,
      debugCode: code,
    };
  }

  verifyOtp(phone: string, code: string, context: OtpContext) {
    const normalizedPhone = this.normalizePhone(phone);
    const entry = this.otpStore.get(normalizedPhone);

    if (!entry) {
      return { valid: false };
    }

    if (entry.context !== context) {
      return { valid: false };
    }

    if (new Date(entry.expiresAt) < new Date()) {
      this.otpStore.delete(normalizedPhone);
      return { valid: false };
    }

    const isValid = entry.code === code;
    if (isValid) {
      this.otpStore.delete(normalizedPhone);
      return { valid: true, meta: entry.meta };
    }

    return { valid: false };
  }

  private generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private normalizePhone(phone: string) {
    return phone?.trim().replace(/\s+/g, '');
  }

  private shouldExposeDebugCode() {
    return process.env.NODE_ENV !== 'production';
  }
}
