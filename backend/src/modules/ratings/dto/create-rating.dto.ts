import {
  IsMongoId,
  IsNumber,
  Min,
  Max,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateRatingDto {
  @IsMongoId()
  ticketId: string;

  @IsMongoId()
  @IsOptional()
  clientId?: string;

  @IsMongoId()
  agentId: string;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @IsOptional()
  @IsString()
  comment?: string;
}

export class AgentRatingsQueryDto {
  @IsMongoId()
  agentId: string;
}
