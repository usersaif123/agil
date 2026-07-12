import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Role } from '../../../common/enums/role.enum';
import { LoyaltyTier } from '../../../common/enums/loyalty-tier.enum';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true, select: false })
  passwordHash: string;

  @Prop({ required: true, enum: Role, default: Role.CLIENT })
  role: Role;

  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ enum: LoyaltyTier, default: LoyaltyTier.STANDARD })
  loyaltyTier: LoyaltyTier;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Station' })
  stationId?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Supplier' })
  companyId?: string;

  @Prop()
  counterNumber?: string;

  @Prop()
  fcmToken?: string;

  @Prop()
  refreshToken?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
