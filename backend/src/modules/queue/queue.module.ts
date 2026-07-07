import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Queue, QueueSchema } from './schemas/queue.schema';
import { QueueService } from './queue.service';
import { QueueController } from './queue.controller';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Queue.name, schema: QueueSchema }]),
    UsersModule,
  ],
  exports: [QueueService],
  providers: [QueueService],
  controllers: [QueueController],
})
export class QueueModule {}
