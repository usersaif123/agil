import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { TruckType } from '../../../common/enums/supplier.enum';

export type SupplierDocument = Supplier & Document;

@Schema()
class Truck {
  @Prop({ required: true })
  plateNumber: string;

  @Prop({ required: true })
  driverName: string;

  @Prop({ required: true })
  driverPhone: string;

  @Prop({ required: true })
  capacity: number;

  @Prop({ required: true, enum: TruckType })
  type: TruckType;
}

@Schema({ timestamps: true })
export class Supplier {
  @Prop({ required: true })
  companyName: string;

  @Prop({ required: true, unique: true })
  contactEmail: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  address: string;

  @Prop({ type: [Truck], default: [] })
  trucks: Truck[];

  @Prop({ default: false })
  isVerified: boolean;
}

export const SupplierSchema = SchemaFactory.createForClass(Supplier);
