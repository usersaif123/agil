import { IsEnum, IsMongoId, IsOptional, IsString } from 'class-validator';
import { DeliveryStatus } from '../../../common/enums/delivery.enum';

export class UpdateDeliveryStatusDto {
  @IsEnum(DeliveryStatus)
  status: DeliveryStatus;

  @IsOptional()
  @IsString()
  note?: string;
}

export class ListDeliveriesQueryDto {
  @IsOptional()
  @IsMongoId()
  stationId?: string;
}
