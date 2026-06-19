import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { Queue, QueueSchema } from '../queue/schemas/queue.schema';
import {
  DeliverySlot,
  DeliverySlotSchema,
} from '../deliveries/schemas/delivery-slot.schema';
import { StationsModule } from '../stations/stations.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Queue.name, schema: QueueSchema },
      { name: DeliverySlot.name, schema: DeliverySlotSchema },
    ]),
    StationsModule,
  ],
  providers: [AnalyticsService],
  controllers: [AnalyticsController],
})
export class AnalyticsModule {}
