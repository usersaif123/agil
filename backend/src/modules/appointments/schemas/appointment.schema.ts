import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import {
  AppointmentStatus,
  ServiceType,
} from '../../../common/enums/appointment.enum';

export type AppointmentDocument = Appointment & Document;

@Schema({ timestamps: true })
export class Appointment {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Station', required: true })
  stationId: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  clientId: string;

  @Prop({ required: true, enum: ServiceType })
  serviceType: ServiceType;

  @Prop({ required: true })
  scheduledAt: Date;

  @Prop({ required: true })
  slotDuration: number;

  @Prop({
    required: true,
    enum: AppointmentStatus,
    default: AppointmentStatus.PENDING,
  })
  status: AppointmentStatus;

  @Prop()
  queuePosition?: number;

  @Prop()
  estimatedWaitMinutes?: number;

  @Prop()
  checkInTime?: Date;

  @Prop()
  completedAt?: Date;
}

export const AppointmentSchema = SchemaFactory.createForClass(Appointment);
