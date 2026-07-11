import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { SmsOtpService } from './sms-otp.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: {
    findByEmailOrPhone: jest.Mock;
    updateRefreshToken: jest.Mock;
    create: jest.Mock;
    findByEmail: jest.Mock;
    findById: jest.Mock;
  };
  let smsOtpService: { sendOtp: jest.Mock; verifyOtp: jest.Mock };

  beforeEach(async () => {
    usersService = {
      findByEmailOrPhone: jest.fn(),
      updateRefreshToken: jest.fn(),
      create: jest.fn(),
      findByEmail: jest.fn(),
      findById: jest.fn(),
    };
    smsOtpService = {
      sendOtp: jest.fn().mockResolvedValue(undefined),
      verifyOtp: jest.fn().mockReturnValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: SmsOtpService, useValue: smsOtpService },
        { provide: JwtService, useValue: { sign: jest.fn(() => 'token') } },
        { provide: ConfigService, useValue: { get: jest.fn(() => 'secret') } },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should send an SMS code for login when an identifier is provided', async () => {
    usersService.findByEmailOrPhone.mockResolvedValue({
      _id: 'user-1',
      email: 'test@example.com',
      phone: '+33600000000',
      role: 'client',
      firstName: 'Ada',
      lastName: 'Lovelace',
    });

    await service.initiateLogin({ identifier: 'test@example.com' });

    expect(smsOtpService.sendOtp).toHaveBeenCalledWith(
      '+33600000000',
      'login',
      expect.objectContaining({ userId: 'user-1' }),
    );
  });
});
