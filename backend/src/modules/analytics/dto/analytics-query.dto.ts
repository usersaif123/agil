import { IsDateString, IsMongoId, IsOptional } from 'class-validator';

export class AnalyticsQueryDto {
  @IsOptional()
  @IsMongoId()
  stationId?: string;

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}
