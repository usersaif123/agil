import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DeliverySlot, DeliverySlotSchema } from './schemas/delivery-slot.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: DeliverySlot.name, schema: DeliverySlotSchema }]),
  ],
  exports: [MongooseModule],
})
export class DeliveriesModule {}
