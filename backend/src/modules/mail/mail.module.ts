import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailService } from './mail.service';
import { BirdClient } from '@messagebird/sdk';

@Module({
  imports: [ConfigModule],
  providers: [
    MailService,
    {
      provide: 'BIRD_CLIENT',
      useFactory: (configService: ConfigService) => {
        const apiKey = configService.get<string>('MESSAGEBIRD_API_KEY');
        if (!apiKey) {
          throw new Error('MESSAGEBIRD_API_KEY is not configured');
        }
        return new BirdClient({ apiKey });
      },
      inject: [ConfigService],
    },
  ],
  exports: [MailService],
})
export class MailModule {}
