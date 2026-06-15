import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type StationDocument = Station & Document;

@Schema()
class Service {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  avgDurationMinutes: number;

  @Prop({ required: true })
  totalSlots: number;
}

@Schema()
class OperatingHours {
  @Prop({ required: true })
  day: string;

  @Prop({ required: true })
  openTime: string;

  @Prop({ required: true })
  closeTime: string;
}

@Schema({ timestamps: true })
export class Station {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  address: string;

  @Prop({
    type: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    required: true,
  })
  coordinates: { lat: number; lng: number };

  @Prop({ type: [Service], default: [] })
  services: Service[];

  @Prop({ type: [OperatingHours], default: [] })
  operatingHours: OperatingHours[];

  @Prop({ required: true, default: 1 })
  deliveryBays: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  managerId: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const StationSchema = SchemaFactory.createForClass(Station);
