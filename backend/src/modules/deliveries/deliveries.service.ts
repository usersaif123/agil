import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  DeliverySlot,
  DeliverySlotDocument,
} from './schemas/delivery-slot.schema';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { DeliveryStatus } from '../../common/enums/delivery.enum';
import { Role } from '../../common/enums/role.enum';
import { UsersService } from '../users/users.service';
import { StationsService } from '../stations/stations.service';
import { SuppliersService } from '../suppliers/suppliers.service';
import { QueueGateway } from '../websockets/queue.gateway';

const ACTIVE_STATUSES = [
  DeliveryStatus.BOOKED,
  DeliveryStatus.EN_ROUTE,
  DeliveryStatus.ARRIVED,
  DeliveryStatus.UNLOADING,
];

const SUPPLIER_ALLOWED_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  [DeliveryStatus.BOOKED]: [DeliveryStatus.EN_ROUTE, DeliveryStatus.CANCELLED],
  [DeliveryStatus.EN_ROUTE]: [DeliveryStatus.ARRIVED, DeliveryStatus.CANCELLED],
  [DeliveryStatus.ARRIVED]: [
    DeliveryStatus.UNLOADING,
    DeliveryStatus.CANCELLED,
  ],
  [DeliveryStatus.UNLOADING]: [DeliveryStatus.COMPLETED],
  [DeliveryStatus.COMPLETED]: [],
  [DeliveryStatus.CANCELLED]: [],
};

const MANAGER_ALLOWED_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  [DeliveryStatus.BOOKED]: [DeliveryStatus.EN_ROUTE, DeliveryStatus.CANCELLED],
  [DeliveryStatus.EN_ROUTE]: [DeliveryStatus.ARRIVED, DeliveryStatus.CANCELLED],
  [DeliveryStatus.ARRIVED]: [
    DeliveryStatus.UNLOADING,
    DeliveryStatus.CANCELLED,
  ],
  [DeliveryStatus.UNLOADING]: [DeliveryStatus.COMPLETED],
  [DeliveryStatus.COMPLETED]: [],
  [DeliveryStatus.CANCELLED]: [],
};

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectModel(DeliverySlot.name)
    private deliveryModel: Model<DeliverySlotDocument>,
    private usersService: UsersService,
    private stationsService: StationsService,
    private suppliersService: SuppliersService,
    private queueGateway: QueueGateway,
  ) {}

  private slotEnd(scheduledAt: Date, durationMinutes: number): Date {
    return new Date(scheduledAt.getTime() + durationMinutes * 60_000);
  }

  private overlaps(
    aStart: Date,
    aDuration: number,
    bStart: Date,
    bDuration: number,
  ): boolean {
    const aEnd = this.slotEnd(aStart, aDuration);
    const bEnd = this.slotEnd(bStart, bDuration);
    return aStart < bEnd && bStart < aEnd;
  }

  private async findAvailableBay(
    stationId: string,
    scheduledAt: Date,
    durationMinutes: number,
    bayCount: number,
  ): Promise<number> {
    const bookings = await this.deliveryModel
      .find({ stationId, status: { $in: ACTIVE_STATUSES } })
      .exec();

    for (let bay = 1; bay <= bayCount; bay++) {
      const bayBookings = bookings.filter((b) => b.bayNumber === bay);
      const hasConflict = bayBookings.some((b) =>
        this.overlaps(
          scheduledAt,
          durationMinutes,
          b.scheduledAt,
          b.estimatedDurationMinutes,
        ),
      );
      if (!hasConflict) return bay;
    }

    throw new ConflictException(
      'No delivery bay available for the requested time window',
    );
  }

  private toResponse(doc: DeliverySlotDocument) {
    const end = this.slotEnd(doc.scheduledAt, doc.estimatedDurationMinutes);
    return {
      id: doc._id.toString(),
      stationId: doc.stationId.toString(),
      supplierId: doc.supplierId.toString(),
      bookedByUserId: doc.bookedByUserId.toString(),
      truckPlate: doc.truckPlate,
      driverName: doc.driverName,
      driverPhone: doc.driverPhone,
      scheduledAt: doc.scheduledAt,
      scheduledEnd: end,
      estimatedDurationMinutes: doc.estimatedDurationMinutes,
      deliveryType: doc.deliveryType,
      status: doc.status,
      bayNumber: doc.bayNumber,
      statusHistory: doc.statusHistory,
      createdAt: (doc as any).createdAt,
      updatedAt: (doc as any).updatedAt,
    };
  }

  private emitUpdate(stationId: string, payload: unknown) {
    this.queueGateway.notifyDeliveryStatusUpdate(stationId, payload);
  }

  async create(dto: CreateDeliveryDto, userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const station = await this.stationsService.findById(dto.stationId);
    if (!station) throw new NotFoundException('Station not found');

    const scheduledAt = new Date(dto.scheduledAt);
    if (scheduledAt.getTime() <= Date.now()) {
      throw new BadRequestException('Scheduled time must be in the future');
    }

    const duration = dto.estimatedDurationMinutes ?? 60;
    const bayNumber = await this.findAvailableBay(
      dto.stationId,
      scheduledAt,
      duration,
      station.deliveryBays,
    );

    const supplier = await this.suppliersService.findOrCreateForUser(user);
    if (!user.companyId) {
      await this.usersService.linkCompany(userId, supplier._id.toString());
    }

    const delivery = await this.deliveryModel.create({
      stationId: dto.stationId,
      supplierId: supplier._id.toString(),
      bookedByUserId: userId,
      truckPlate: dto.truckPlate,
      driverName: dto.driverName,
      driverPhone: dto.driverPhone,
      scheduledAt,
      estimatedDurationMinutes: duration,
      deliveryType: dto.deliveryType,
      status: DeliveryStatus.BOOKED,
      bayNumber,
      statusHistory: [
        { status: DeliveryStatus.BOOKED, note: 'Booking created' },
      ],
    });

    const response = this.toResponse(delivery);
    this.emitUpdate(dto.stationId, response);
    return response;
  }

  async findAll(userId: string, role: Role, stationId?: string) {
    const filter: Record<string, unknown> = {};

    if (role === Role.SUPPLIER) {
      filter.bookedByUserId = userId;
    } else if (role === Role.MANAGER) {
      const user = await this.usersService.findById(userId);
      let managerStation = stationId ?? user?.stationId?.toString();
      if (!managerStation) {
        const stations = await this.stationsService.findAll();
        managerStation = stations[0]?._id.toString();
      }
      if (!managerStation) {
        throw new BadRequestException('No station available');
      }
      filter.stationId = managerStation;
    } else if (role === Role.SUPERADMIN) {
      if (stationId) filter.stationId = stationId;
    } else {
      throw new ForbiddenException('You cannot list deliveries');
    }

    const deliveries = await this.deliveryModel
      .find(filter)
      .sort({ scheduledAt: 1 })
      .exec();

    return deliveries.map((d) => this.toResponse(d));
  }

  async findOne(id: string, userId: string, role: Role) {
    if (!Types.ObjectId.isValid(id))
      throw new NotFoundException('Delivery not found');
    const delivery = await this.deliveryModel.findById(id).exec();
    if (!delivery) throw new NotFoundException('Delivery not found');

    const isOwner = delivery.bookedByUserId.toString() === userId;
    const isManager = role === Role.MANAGER || role === Role.SUPERADMIN;

    if (!isOwner && !isManager) {
      throw new ForbiddenException('You cannot view this delivery');
    }

    if (role === Role.MANAGER) {
      const user = await this.usersService.findById(userId);
      if (
        user?.stationId &&
        delivery.stationId.toString() !== user.stationId.toString()
      ) {
        throw new ForbiddenException('Delivery is not for your station');
      }
    }

    return this.toResponse(delivery);
  }

  async updateStatus(
    id: string,
    status: DeliveryStatus,
    userId: string,
    role: Role,
    note?: string,
  ) {
    const delivery = await this.deliveryModel.findById(id).exec();
    if (!delivery) throw new NotFoundException('Delivery not found');

    const isOwner = delivery.bookedByUserId.toString() === userId;
    const isManager = role === Role.MANAGER || role === Role.SUPERADMIN;

    if (role === Role.SUPPLIER) {
      if (!isOwner)
        throw new ForbiddenException('You cannot update this delivery');
      const allowed = SUPPLIER_ALLOWED_TRANSITIONS[delivery.status] ?? [];
      if (!allowed.includes(status)) {
        throw new BadRequestException(
          `Cannot transition from ${delivery.status} to ${status}`,
        );
      }
    } else if (isManager) {
      const allowed = MANAGER_ALLOWED_TRANSITIONS[delivery.status] ?? [];
      if (!allowed.includes(status)) {
        throw new BadRequestException(
          `Cannot transition from ${delivery.status} to ${status}`,
        );
      }
      if (role === Role.MANAGER) {
        const user = await this.usersService.findById(userId);
        if (
          user?.stationId &&
          delivery.stationId.toString() !== user.stationId.toString()
        ) {
          throw new ForbiddenException('Delivery is not for your station');
        }
      }
    } else {
      throw new ForbiddenException('You cannot update delivery status');
    }

    delivery.status = status;
    delivery.statusHistory.push({ status, note, timestamp: new Date() });
    await delivery.save();

    const response = this.toResponse(delivery);
    this.emitUpdate(delivery.stationId.toString(), response);
    return response;
  }

  async cancel(id: string, userId: string, role: Role) {
    const delivery = await this.deliveryModel.findById(id).exec();
    if (!delivery) throw new NotFoundException('Delivery not found');

    const isOwner = delivery.bookedByUserId.toString() === userId;
    const isManager = role === Role.MANAGER || role === Role.SUPERADMIN;

    if (!isOwner && !isManager) {
      throw new ForbiddenException('You cannot cancel this delivery');
    }

    if (
      [DeliveryStatus.COMPLETED, DeliveryStatus.CANCELLED].includes(
        delivery.status,
      )
    ) {
      throw new BadRequestException('Delivery is already closed');
    }

    if (
      role === Role.SUPPLIER &&
      delivery.status === DeliveryStatus.UNLOADING
    ) {
      throw new BadRequestException('Cannot cancel while unloading');
    }

    delivery.status = DeliveryStatus.CANCELLED;
    delivery.statusHistory.push({
      status: DeliveryStatus.CANCELLED,
      note: isOwner ? 'Cancelled by supplier' : 'Cancelled by manager',
      timestamp: new Date(),
    });
    await delivery.save();

    const response = this.toResponse(delivery);
    this.emitUpdate(delivery.stationId.toString(), response);
    return response;
  }
}
