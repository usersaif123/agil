import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('ratings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @Post()
  @Roles(Role.CLIENT)
  create(@Body() dto: CreateRatingDto, @Request() req: any) {
    return this.ratingsService.create({
      ...dto,
      clientId: req.user.userId,
    });
  }

  @Get('agent/:agentId')
  @Roles(Role.AGENT_GUILLET, Role.MANAGER, Role.SUPERADMIN)
  findByAgent(@Param('agentId') agentId: string) {
    return this.ratingsService.findByAgent(agentId);
  }

  @Get('agent/:agentId/average')
  @Roles(Role.AGENT_GUILLET, Role.MANAGER, Role.SUPERADMIN)
  getAverage(@Param('agentId') agentId: string) {
    return this.ratingsService.getAverageForAgent(agentId);
  }
}
