import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { TruckType } from '../../../common/enums/supplier.enum';

export class CreateDeliveryDto {
  @IsMongoId()
  stationId: string;

  @IsDateString()
  scheduledAt: string;

  @IsOptional()
  @IsNumber()
  @Min(15)
  estimatedDurationMinutes?: number;

  @IsEnum(TruckType)
  deliveryType: TruckType;

  @IsString()
  @MinLength(2)
  truckPlate: string;

  @IsString()
  @MinLength(2)
  driverName: string;

  @IsString()
  @MinLength(6)
  driverPhone: string;
}
