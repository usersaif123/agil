import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Queue, QueueDocument, Ticket } from './schemas/queue.schema';
import { ServiceType } from '../../common/enums/appointment.enum';
import { TicketStatus } from '../../common/enums/queue.enum';
import { LoyaltyTier } from '../../common/enums/loyalty-tier.enum';
import { PaymentMethod } from '../../common/enums/payment-method.enum';
import { Role } from '../../common/enums/role.enum';
import { UserDocument } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';
import { QueueGateway } from '../websockets/queue.gateway';
import { MailService } from '../mail/mail.service';
import { StationsService } from '../stations/stations.service';
import { RatingsService } from '../ratings/ratings.service';
import { CreateQueueTicketDto } from './dto/create-queue-ticket.dto';
import {
  DEFAULT_SERVICE_TIMES,
  TICKET_PREFIX,
} from '../../common/constants/service-times.constant';

export interface TicketResponse {
  id: string;
  ticketNumber: string;
  clientId: string;
  stationId: string;
  stationName?: string;
  serviceType: ServiceType;
  status: TicketStatus;
  priority: number;
  isVirtual: boolean;
  paymentMethod?: PaymentMethod;
  eta?: number;
  estimatedWaitMinutes: number;
  position: number;
  createdAt: Date;
  calledAt?: Date;
  counterNumber?: string;
  agentId?: string;
  rating?: {
    value: number;
    comment?: string;
  };
  client?: {
    firstName: string;
    lastName: string;
    loyaltyTier: string;
  };
}

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @InjectModel(Queue.name) private queueModel: Model<QueueDocument>,
    private usersService: UsersService,
    private queueGateway: QueueGateway,
    private mailService: MailService,
    private stationsService: StationsService,
    private ratingsService: RatingsService,
  ) {}

  async getQueue(
    stationId: string,
    serviceType: ServiceType,
  ): Promise<QueueDocument> {
    let queue = await this.queueModel
      .findOne({ stationId, serviceType })
      .exec();
    if (!queue) {
      queue = new this.queueModel({
        stationId,
        serviceType,
        tickets: [],
        avgServiceTimeMinutes: DEFAULT_SERVICE_TIMES[serviceType],
      });
      await queue.save();
    }
    return queue;
  }

  getAvgServiceTime(queue: QueueDocument, serviceType: ServiceType): number {
    return queue.avgServiceTimeMinutes || DEFAULT_SERVICE_TIMES[serviceType];
  }

  getSortedWaitingTickets(tickets: Ticket[]): Ticket[] {
    return tickets
      .filter((t) => t.status === TicketStatus.WAITING)
      .sort(
        (a, b) =>
          a.priority - b.priority || a.takenAt.getTime() - b.takenAt.getTime(),
      );
  }

  calculateWaitTime(
    queue: QueueDocument,
    serviceType: ServiceType,
    ticket: Ticket,
  ): number {
    const avg = this.getAvgServiceTime(queue, serviceType);
    const waiting = this.getSortedWaitingTickets(queue.tickets);
    const index = waiting.findIndex(
      (t) => t._id.toString() === ticket._id.toString(),
    );
    if (index < 0) return 0;
    return index * avg;
  }

  priorityScore(basePosition: number, user: UserDocument): number {
    let score = basePosition;
    if (user.loyaltyTier === LoyaltyTier.VIP) score -= 5;
    if (user.loyaltyTier === LoyaltyTier.GOLD) score -= 3;
    if (user.loyaltyTier === LoyaltyTier.SILVER) score -= 1;
    return score;
  }

  private generateTicketNumber(
    queue: QueueDocument,
    serviceType: ServiceType,
  ): string {
    const prefix = TICKET_PREFIX[serviceType];
    const count =
      queue.tickets.filter((t) => t.ticketNumber.startsWith(`${prefix}-`))
        .length + 1;
    return `${prefix}-${String(count).padStart(3, '0')}`;
  }

  private async findTicketContext(ticketId: string) {
    if (!Types.ObjectId.isValid(ticketId)) {
      throw new NotFoundException('Ticket not found');
    }
    const queue = await this.queueModel
      .findOne({ 'tickets._id': ticketId })
      .exec();
    if (!queue) {
      throw new NotFoundException('Ticket not found');
    }
    const ticket = queue.tickets.find((t) => t._id.toString() === ticketId);
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }
    return { queue, ticket };
  }

  private async toTicketResponse(
    queue: QueueDocument,
    ticket: Ticket,
    includeClient = false,
  ): Promise<TicketResponse> {
    const waiting = this.getSortedWaitingTickets(queue.tickets);
    const position =
      ticket.status === TicketStatus.WAITING
        ? waiting.findIndex((t) => t._id.toString() === ticket._id.toString()) +
          1
        : 0;

    const station = await this.stationsService.findById(
      queue.stationId.toString(),
    );

    const response: TicketResponse = {
      id: ticket._id.toString(),
      ticketNumber: ticket.ticketNumber,
      clientId: ticket.clientId.toString(),
      stationId: queue.stationId.toString(),
      stationName: station?.name,
      serviceType: queue.serviceType,
      status: ticket.status,
      priority: ticket.priority,
      isVirtual: ticket.isVirtual,
      paymentMethod: ticket.paymentMethod,
      eta: ticket.eta,
      estimatedWaitMinutes: this.calculateWaitTime(
        queue,
        queue.serviceType,
        ticket,
      ),
      position,
      createdAt: ticket.takenAt,
      calledAt: ticket.calledAt,
      counterNumber: ticket.counterNumber,
      agentId: ticket.agentId?.toString(),
    };

    if (ticket.status === TicketStatus.DONE) {
      const rating = await this.ratingsService
        .findByAgent(ticket.agentId?.toString() || '')
        .catch(() => null);
      const ticketRating = rating?.find(
        (r) => r.ticketId.toString() === ticket._id.toString(),
      );
      if (ticketRating) {
        response.rating = {
          value: ticketRating.rating,
          comment: ticketRating.comment,
        };
      }
    }

    if (includeClient) {
      const client = await this.usersService.findById(
        ticket.clientId.toString(),
      );
      if (client) {
        response.client = {
          firstName: client.firstName,
          lastName: client.lastName,
          loyaltyTier: client.loyaltyTier,
        };
      }
    }

    return response;
  }

  private emitQueueUpdate(queue: QueueDocument) {
    this.queueGateway.notifyQueueUpdate(
      queue.stationId.toString(),
      queue.serviceType,
      { stationId: queue.stationId, serviceType: queue.serviceType },
    );
  }

  async joinQueue(
    dto: CreateQueueTicketDto,
    userId: string,
  ): Promise<TicketResponse> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const queue = await this.getQueue(dto.stationId, dto.serviceType);

    const active = queue.tickets.find(
      (t) =>
        t.clientId.toString() === userId &&
        [
          TicketStatus.WAITING,
          TicketStatus.CALLED,
          TicketStatus.IN_PROGRESS,
        ].includes(t.status),
    );
    if (active) {
      throw new ConflictException(
        'You already have an active ticket for this service',
      );
    }

    const waiting = this.getSortedWaitingTickets(queue.tickets);
    const basePosition = waiting.length;
    const priority = this.priorityScore(basePosition, user);

    const ticketNumber = this.generateTicketNumber(queue, dto.serviceType);
    const newTicket = {
      ticketNumber,
      clientId: userId,
      status: TicketStatus.WAITING,
      priority,
      isVirtual: true,
      paymentMethod: dto.paymentMethod,
      eta: dto.estimatedArrivalMinutes,
      takenAt: new Date(),
    } as Ticket;

    queue.tickets.push(newTicket);
    const savedTicket = queue.tickets[queue.tickets.length - 1];
    savedTicket.estimatedWaitMinutes = this.calculateWaitTime(
      queue,
      dto.serviceType,
      savedTicket,
    );

    await queue.save();

    const response = await this.toTicketResponse(queue, savedTicket);
    this.emitQueueUpdate(queue);
    this.queueGateway.notifyAgentNewTicket(dto.stationId, response);

    void this.mailService
      .sendTicketConfirmation(user.email, response)
      .catch((err) =>
        this.logger.error(
          `Failed to send ticket confirmation email to ${user.email}`,
          err,
        ),
      );

    return response;
  }

  async getStationQueues(
    stationId: string,
    serviceType?: ServiceType,
    requesterId?: string,
    requesterRole?: Role,
  ) {
    const types = serviceType ? [serviceType] : Object.values(ServiceType);

    const lanes = await Promise.all(
      types.map(async (type) => {
        const queue = await this.getQueue(stationId, type);
        const waiting = this.getSortedWaitingTickets(queue.tickets);
        const serving = queue.tickets.find(
          (t) =>
            t.status === TicketStatus.CALLED ||
            t.status === TicketStatus.IN_PROGRESS,
        );

        const isManager =
          requesterRole === Role.MANAGER ||
          requesterRole === Role.SUPERADMIN ||
          requesterRole === Role.AGENT_GUILLET;

        const tickets = await Promise.all(
          queue.tickets
            .filter((t) => {
              if (isManager) return true;
              if (requesterId && t.clientId.toString() === requesterId)
                return true;
              return (
                t.status === TicketStatus.WAITING ||
                t.status === TicketStatus.CALLED
              );
            })
            .map((t) => this.toTicketResponse(queue, t, isManager)),
        );

        return {
          serviceType: type,
          currentlyServing:
            serving?.ticketNumber ?? queue.currentlyServing ?? null,
          avgServiceTimeMinutes: this.getAvgServiceTime(queue, type),
          waitingCount: waiting.length,
          tickets: tickets.sort(
            (a, b) => a.priority - b.priority || a.position - b.position,
          ),
        };
      }),
    );

    return { stationId, lanes };
  }

  async getTicketById(
    ticketId: string,
    requesterId?: string,
    requesterRole?: Role,
  ): Promise<TicketResponse> {
    const { queue, ticket } = await this.findTicketContext(ticketId);
    const isOwner = ticket.clientId.toString() === requesterId;
    const isManager =
      requesterRole === Role.MANAGER || requesterRole === Role.SUPERADMIN;

    if (!isOwner && !isManager) {
      throw new ForbiddenException('You cannot view this ticket');
    }

    return this.toTicketResponse(queue, ticket, isManager);
  }

  async callTicket(
    ticketId: string,
    callerId?: string,
  ): Promise<TicketResponse> {
    const { queue, ticket } = await this.findTicketContext(ticketId);

    if (ticket.status !== TicketStatus.WAITING) {
      throw new BadRequestException('Only waiting tickets can be called');
    }

    ticket.status = TicketStatus.CALLED;
    ticket.calledAt = new Date();
    queue.currentlyServing = ticket.ticketNumber;

    let counterNumber: string | undefined;
    if (callerId) {
      const caller = await this.usersService.findById(callerId);
      if (caller?.counterNumber) {
        counterNumber = caller.counterNumber;
        ticket.counterNumber = counterNumber;
        ticket.agentId = callerId;
      }
    }

    await queue.save();

    const response = await this.toTicketResponse(queue, ticket, true);
    this.queueGateway.notifyTicketCalled(
      queue.stationId.toString(),
      queue.serviceType,
      response,
    );
    this.emitQueueUpdate(queue);
    return response;
  }

  async completeTicket(ticketId: string): Promise<TicketResponse> {
    const { queue, ticket } = await this.findTicketContext(ticketId);

    if (
      ticket.status !== TicketStatus.CALLED &&
      ticket.status !== TicketStatus.IN_PROGRESS
    ) {
      throw new BadRequestException(
        'Ticket must be called or in progress to complete',
      );
    }

    ticket.status = TicketStatus.DONE;
    ticket.servedAt = new Date();
    if (queue.currentlyServing === ticket.ticketNumber) {
      queue.currentlyServing = undefined;
    }
    await queue.save();

    const response = await this.toTicketResponse(queue, ticket, true);
    this.emitQueueUpdate(queue);
    return response;
  }

  async declineTicket(ticketId: string): Promise<TicketResponse> {
    const { queue, ticket } = await this.findTicketContext(ticketId);

    if (ticket.status !== TicketStatus.CALLED) {
      throw new BadRequestException('Only called tickets can be declined');
    }

    ticket.status = TicketStatus.NO_SHOW;
    if (queue.currentlyServing === ticket.ticketNumber) {
      queue.currentlyServing = undefined;
    }
    await queue.save();

    const response = await this.toTicketResponse(queue, ticket, true);

    const client = await this.usersService.findById(ticket.clientId.toString());
    if (client?.email) {
      void this.mailService.sendDeclineNotification(client.email, {
        ticketNumber: ticket.ticketNumber,
        stationName: response.stationName,
        serviceType: queue.serviceType,
      });
    }

    this.emitQueueUpdate(queue);
    return response;
  }

  async cancelTicket(
    ticketId: string,
    requesterId: string,
    requesterRole: Role,
  ): Promise<TicketResponse> {
    const { queue, ticket } = await this.findTicketContext(ticketId);
    const isOwner = ticket.clientId.toString() === requesterId;
    const isManager =
      requesterRole === Role.MANAGER || requesterRole === Role.SUPERADMIN;

    if (!isOwner && !isManager) {
      throw new ForbiddenException('You cannot cancel this ticket');
    }

    if ([TicketStatus.DONE, TicketStatus.NO_SHOW].includes(ticket.status)) {
      throw new BadRequestException('Ticket is already closed');
    }

    ticket.status = TicketStatus.NO_SHOW;
    if (queue.currentlyServing === ticket.ticketNumber) {
      queue.currentlyServing = undefined;
    }
    await queue.save();

    const response = await this.toTicketResponse(queue, ticket, true);
    this.emitQueueUpdate(queue);
    return response;
  }
}
