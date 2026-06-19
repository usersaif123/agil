import { IsEnum, IsMongoId, IsNumber, IsOptional, Min } from 'class-validator';
import { ServiceType } from '../../../common/enums/appointment.enum';

export class CreateQueueTicketDto {
  @IsMongoId()
  stationId: string;

  @IsEnum(ServiceType)
  serviceType: ServiceType;

  /** Minutes until the client expects to arrive at the station */
  @IsOptional()
  @IsNumber()
  @Min(1)
  estimatedArrivalMinutes?: number;
}
