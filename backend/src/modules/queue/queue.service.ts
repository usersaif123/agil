import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Queue, QueueDocument } from './schemas/queue.schema';
import { ServiceType } from '../../common/enums/appointment.enum';
import { TicketStatus } from '../../common/enums/queue.enum';
import { LoyaltyTier } from '../../common/enums/loyalty-tier.enum';
import { UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class QueueService {
  constructor(
    @InjectModel(Queue.name) private queueModel: Model<QueueDocument>,
  ) {}

  async getQueue(stationId: string, serviceType: ServiceType): Promise<QueueDocument> {
    let queue = await this.queueModel.findOne({ stationId, serviceType }).exec();
    if (!queue) {
      queue = new this.queueModel({ stationId, serviceType, tickets: [] });
      await queue.save();
    }
    return queue;
  }

  async calculateWaitTime(stationId: string, serviceType: ServiceType, newTicketPosition: number): Promise<number> {
    const queue = await this.getQueue(stationId, serviceType);
    const avgServiceTime = queue.avgServiceTimeMinutes || 15; // default 15 mins
    
    const ticketsAhead = queue.tickets.filter(
      (t, index) => index < newTicketPosition && t.status === TicketStatus.WAITING
    ).length;

    return ticketsAhead * avgServiceTime;
  }

  priorityScore(ticket: any, user: UserDocument, fuelLevel?: number): number {
    let base = ticket.position || 0;

    if (user.loyaltyTier === LoyaltyTier.VIP) base -= 5;
    if (user.loyaltyTier === LoyaltyTier.GOLD) base -= 3;
    
    // Urgent fuel delivery logic (if applicable)
    if (fuelLevel !== undefined && fuelLevel < 20) {
      base -= 10;
    }

    return base;
  }

  async addTicket(stationId: string, serviceType: ServiceType, userId: string, isVirtual = false, eta?: number) {
    const queue = await this.getQueue(stationId, serviceType);
    
    const ticketNumber = `${serviceType.charAt(0).toUpperCase()}${queue.tickets.length + 1}`;
    
    const newTicket = {
      ticketNumber,
      clientId: userId,
      status: TicketStatus.WAITING,
      priority: 0, // Will be calculated
      isVirtual,
      eta,
      takenAt: new Date(),
    };

    queue.tickets.push(newTicket as any);
    await queue.save();
    
    return newTicket;
  }

  async callNext(stationId: string, serviceType: ServiceType) {
    const queue = await this.getQueue(stationId, serviceType);
    
    const nextTicket = queue.tickets
      .filter(t => t.status === TicketStatus.WAITING)
      .sort((a, b) => a.priority - b.priority)[0];

    if (!nextTicket) {
      throw new NotFoundException('No tickets in queue');
    }

    nextTicket.status = TicketStatus.CALLED;
    nextTicket.calledAt = new Date();
    queue.currentlyServing = nextTicket.ticketNumber;
    
    await queue.save();
    return nextTicket;
  }
}
