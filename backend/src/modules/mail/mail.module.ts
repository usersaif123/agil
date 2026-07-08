import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailService } from './mail.service';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const port = Number(configService.get<string>('MAIL_PORT')) || 587;

        return {
          transport: {
            host: configService.get<string>('MAIL_HOST'),
            port,
            secure: port === 465,
            auth: {
              user: configService.get<string>('MAIL_USER'),
              pass: configService.get<string>('MAIL_PASS'),
            },
          },
          defaults: {
            from:
              configService.get<string>('MAIL_FROM') ||
              '"Agil Smart Station" <noreply@agil.tn>',
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
