import { IsEnum, IsMongoId, IsOptional } from 'class-validator';
import { ServiceType } from '../../../common/enums/appointment.enum';

export class GetQueueQueryDto {
  @IsMongoId()
  stationId: string;

  @IsOptional()
  @IsEnum(ServiceType)
  serviceType?: ServiceType;
}
