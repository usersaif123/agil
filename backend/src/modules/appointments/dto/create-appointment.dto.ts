import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { ServiceType } from '../../../common/enums/appointment.enum';

export class CreateAppointmentDto {
  @IsMongoId()
  stationId: string;

  @IsEnum(ServiceType)
  serviceType: ServiceType;

  @IsDateString()
  scheduledAt: string;

  @IsOptional()
  @IsNumber()
  @Min(5)
  slotDuration?: number;
}
