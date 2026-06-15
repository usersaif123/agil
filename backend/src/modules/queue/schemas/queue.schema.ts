import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { TicketStatus } from '../../../common/enums/queue.enum';
import { ServiceType } from '../../../common/enums/appointment.enum';

export type QueueDocument = Queue & Document;

@Schema()
class Ticket {
  @Prop({ required: true })
  ticketNumber: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  clientId: string;

  @Prop({ required: true, enum: TicketStatus, default: TicketStatus.WAITING })
  status: TicketStatus;

  @Prop({ required: true, default: 0 })
  priority: number;

  @Prop({ required: true, default: false })
  isVirtual: boolean;

  @Prop()
  eta?: number;

  @Prop({ default: Date.now })
  takenAt: Date;

  @Prop()
  calledAt?: Date;

  @Prop()
  servedAt?: Date;
}

@Schema({ timestamps: true })
export class Queue {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Station', required: true })
  stationId: string;

  @Prop({ required: true, enum: ServiceType })
  serviceType: ServiceType;

  @Prop({ type: [Ticket], default: [] })
  tickets: Ticket[];

  @Prop()
  currentlyServing?: string;

  @Prop({ default: 0 })
  avgServiceTimeMinutes: number;
}

export const QueueSchema = SchemaFactory.createForClass(Queue);
