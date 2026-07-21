import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { QueueService } from './queue.service';
import { CreateQueueTicketDto } from './dto/create-queue-ticket.dto';
import { GetQueueQueryDto } from './dto/get-queue-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('queue')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QueueController {
  constructor(private queueService: QueueService) {}

  @Post()
  @Roles(Role.CLIENT)
  joinQueue(@Body() dto: CreateQueueTicketDto, @Request() req) {
    return this.queueService.joinQueue(dto, req.user.userId);
  }

  @Get()
  getStationQueues(@Query() query: GetQueueQueryDto, @Request() req) {
    return this.queueService.getStationQueues(
      query.stationId,
      query.serviceType,
      req.user.userId,
      req.user.role,
    );
  }

  @Get(':id')
  getTicket(@Param('id') id: string, @Request() req) {
    return this.queueService.getTicketById(id, req.user.userId, req.user.role);
  }

  @Patch(':id/call')
  @Roles(Role.MANAGER, Role.SUPERADMIN, Role.AGENT_GUILLET)
  callTicket(@Param('id') id: string, @Request() req) {
    return this.queueService.callTicket(id, req.user.userId);
  }

  @Patch(':id/complete')
  @Roles(Role.MANAGER, Role.SUPERADMIN, Role.AGENT_GUILLET)
  completeTicket(@Param('id') id: string) {
    return this.queueService.completeTicket(id);
  }

  @Patch(':id/decline')
  @Roles(Role.MANAGER, Role.SUPERADMIN, Role.AGENT_GUILLET)
  declineTicket(@Param('id') id: string) {
    return this.queueService.declineTicket(id);
  }

  @Delete(':id')
  cancelTicket(@Param('id') id: string, @Request() req) {
    return this.queueService.cancelTicket(id, req.user.userId, req.user.role);
  }
}
