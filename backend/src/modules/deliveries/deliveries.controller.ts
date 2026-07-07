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
import { DeliveriesService } from './deliveries.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import {
  ListDeliveriesQueryDto,
  UpdateDeliveryStatusDto,
} from './dto/update-delivery-status.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('deliveries')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DeliveriesController {
  constructor(private deliveriesService: DeliveriesService) {}

  @Post()
  @Roles(Role.SUPPLIER)
  create(@Body() dto: CreateDeliveryDto, @Request() req) {
    return this.deliveriesService.create(dto, req.user.userId);
  }

  @Get()
  @Roles(Role.SUPPLIER, Role.MANAGER, Role.SUPERADMIN)
  findAll(@Query() query: ListDeliveriesQueryDto, @Request() req) {
    return this.deliveriesService.findAll(
      req.user.userId,
      req.user.role,
      query.stationId,
    );
  }

  @Get(':id')
  @Roles(Role.SUPPLIER, Role.MANAGER, Role.SUPERADMIN)
  findOne(@Param('id') id: string, @Request() req) {
    return this.deliveriesService.findOne(id, req.user.userId, req.user.role);
  }

  @Patch(':id/status')
  @Roles(Role.SUPPLIER, Role.MANAGER, Role.SUPERADMIN)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateDeliveryStatusDto,
    @Request() req,
  ) {
    return this.deliveriesService.updateStatus(
      id,
      dto.status,
      req.user.userId,
      req.user.role,
      dto.note,
    );
  }

  @Delete(':id')
  @Roles(Role.SUPPLIER, Role.MANAGER, Role.SUPERADMIN)
  cancel(@Param('id') id: string, @Request() req) {
    return this.deliveriesService.cancel(id, req.user.userId, req.user.role);
  }
}
