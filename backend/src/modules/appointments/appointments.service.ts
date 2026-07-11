import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Appointment, AppointmentDocument } from './schemas/appointment.schema';
import { AppointmentStatus } from '../../common/enums/appointment.enum';
import { DEFAULT_SERVICE_TIMES } from '../../common/constants/service-times.constant';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@Injectable()
export class AppointmentsService {
  private readonly logger = new Logger(AppointmentsService.name);

  constructor(
    @InjectModel(Appointment.name)
    private appointmentModel: Model<AppointmentDocument>,
    private usersService: UsersService,
    private mailService: MailService,
  ) {}

  async create(
    dto: CreateAppointmentDto,
    userId: string,
  ): Promise<AppointmentDocument> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const scheduledAt = new Date(dto.scheduledAt);
    if (scheduledAt.getTime() <= Date.now()) {
      throw new BadRequestException('Scheduled time must be in the future');
    }

    const slotDuration =
      dto.slotDuration ?? DEFAULT_SERVICE_TIMES[dto.serviceType];

    const appointment = await this.appointmentModel.create({
      stationId: dto.stationId,
      clientId: userId,
      serviceType: dto.serviceType,
      scheduledAt,
      slotDuration,
      status: AppointmentStatus.CONFIRMED,
    });

    void this.mailService
      .sendBookingConfirmation(user.email, {
        id: appointment._id.toString(),
        stationId: appointment.stationId.toString(),
        serviceType: appointment.serviceType,
        scheduledAt: appointment.scheduledAt,
        slotDuration: appointment.slotDuration,
        status: appointment.status,
        clientName: `${user.firstName} ${user.lastName}`,
      })
      .catch((err) =>
        this.logger.error(
          `Failed to send booking confirmation email to ${user.email}`,
          err,
        ),
      );

    return appointment;
  }
}
