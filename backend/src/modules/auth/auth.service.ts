import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { User } from '../users/schemas/user.schema';
import { SmsOtpService } from './sms-otp.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private smsOtpService: SmsOtpService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      const { passwordHash, ...result } = user.toObject();
      return result;
    }
    return null;
  }

  async sendRegisterOtp(phone: string) {
    if (!phone) {
      throw new BadRequestException('Phone number is required');
    }

    return this.smsOtpService.sendOtp(phone, 'register');
  }

  async verifyRegisterOtp(phone: string, code: string) {
    const result = this.smsOtpService.verifyOtp(phone, code, 'register');
    if (!result.valid) {
      throw new UnauthorizedException('Invalid or expired verification code');
    }

    return { success: true, message: 'Phone verified successfully' };
  }

  async initiateLogin(payload: { identifier: string }) {
    const user = await this.usersService.findByEmailOrPhone(payload.identifier);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const phone = user.phone;
    return this.smsOtpService.sendOtp(phone, 'login', {
      userId: user._id.toString(),
    });
  }

  async verifyLoginOtp(identifier: string, code: string) {
    const user = await this.usersService.findByEmailOrPhone(identifier);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const result = this.smsOtpService.verifyOtp(user.phone, code, 'login');
    if (!result.valid) {
      throw new UnauthorizedException('Invalid or expired verification code');
    }
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return this.login(user);
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user._id, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: '7d',
    });

    await this.usersService.updateRefreshToken(user._id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        stationId: user.stationId,
      },
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });
      const user = await this.usersService.findById(payload.sub);

      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException();
      }

      const newPayload = { email: user.email, sub: user._id, role: user.role };
      const newAccessToken = this.jwtService.sign(newPayload);
      const newRefreshToken = this.jwtService.sign(newPayload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      });

      await this.usersService.updateRefreshToken(
        user._id.toString(),
        newRefreshToken,
      );

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (e) {
      throw new UnauthorizedException();
    }
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshToken(userId, null);
  }

  async register(userData: any) {
    try {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const { password, ...rest } = userData;
      const user = await this.usersService.create({
        ...rest,
        passwordHash: hashedPassword,
      });
      return this.login(user);
    } catch (error: any) {
      if (error.code === 11000) {
        const field = Object.keys(error.keyValue)[0];
        throw new ConflictException(`${field} already exists`);
      }
      throw new BadRequestException(error.message);
    }
  }
}
