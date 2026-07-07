import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Queue, QueueSchema } from './schemas/queue.schema';
import { QueueService } from './queue.service';
import { QueueController } from './queue.controller';
import { UsersModule } from '../users/users.module';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Queue.name, schema: QueueSchema }]),
    UsersModule,
    MailModule,
  ],
  exports: [QueueService],
  providers: [QueueService],
  controllers: [QueueController],
})
export class QueueModule {}
