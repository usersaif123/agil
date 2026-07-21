import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type RatingDocument = Rating & Document;

@Schema({ timestamps: true })
export class Rating {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  clientId: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  agentId: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Ticket',
    required: true,
    unique: true,
  })
  ticketId: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Station' })
  stationId?: string;

  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @Prop()
  comment?: string;
}

export const RatingSchema = SchemaFactory.createForClass(Rating);
