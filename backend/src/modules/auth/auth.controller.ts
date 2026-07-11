import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from '../../common/guards/local-auth.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() userData: RegisterDto) {
    return this.authService.register(userData);
  }

  @Post('register/send-otp')
  async sendRegisterOtp(@Body('phone') phone: string) {
    return this.authService.sendRegisterOtp(phone);
  }

  @Post('register/verify-otp')
  async verifyRegisterOtp(@Body() body: { phone: string; code: string }) {
    return this.authService.verifyRegisterOtp(body.phone, body.code);
  }

  @Post('login/send-otp')
  async sendLoginOtp(@Body('identifier') identifier: string) {
    return this.authService.initiateLogin({ identifier });
  }

  @Post('login/verify-otp')
  async verifyLoginOtp(@Body() body: { identifier: string; code: string }) {
    return this.authService.verifyLoginOtp(body.identifier, body.code);
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req) {
    return this.authService.login(req.user);
  }

  @Post('refresh')
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refresh(refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Request() req) {
    return this.authService.logout(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }
}
