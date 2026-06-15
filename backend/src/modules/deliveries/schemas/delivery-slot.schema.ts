import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { DeliveryStatus } from '../../../common/enums/delivery.enum';
import { TruckType } from '../../../common/enums/supplier.enum';

export type DeliverySlotDocument = DeliverySlot & Document;

@Schema()
class StatusHistory {
  @Prop({ required: true, enum: DeliveryStatus })
  status: DeliveryStatus;

  @Prop({ default: Date.now })
  timestamp: Date;

  @Prop()
  note?: string;
}

@Schema({ timestamps: true })
export class DeliverySlot {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Station', required: true })
  stationId: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Supplier', required: true })
  supplierId: string;

  @Prop({ required: true })
  truckId: string; // ID within supplier's trucks array

  @Prop({ required: true })
  scheduledAt: Date;

  @Prop({ required: true })
  estimatedDurationMinutes: number;

  @Prop({ required: true, enum: TruckType })
  deliveryType: TruckType;

  @Prop({ required: true, enum: DeliveryStatus, default: DeliveryStatus.BOOKED })
  status: DeliveryStatus;

  @Prop({ type: [StatusHistory], default: [] })
  statusHistory: StatusHistory[];

  @Prop()
  bayNumber?: number;
}

export const DeliverySlotSchema = SchemaFactory.createForClass(DeliverySlot);
