import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Queue, QueueDocument } from '../queue/schemas/queue.schema';
import {
  DeliverySlot,
  DeliverySlotDocument,
} from '../deliveries/schemas/delivery-slot.schema';
import { StationsService } from '../stations/stations.service';
import { TicketStatus } from '../../common/enums/queue.enum';
import { DeliveryStatus } from '../../common/enums/delivery.enum';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';
import { StationDocument } from '../stations/schemas/station.schema';

const ACTIVE_TICKET_STATUSES = [
  TicketStatus.WAITING,
  TicketStatus.CALLED,
  TicketStatus.IN_PROGRESS,
];

const ACTIVE_DELIVERY_STATUSES = [
  DeliveryStatus.BOOKED,
  DeliveryStatus.EN_ROUTE,
  DeliveryStatus.ARRIVED,
  DeliveryStatus.UNLOADING,
];

interface FlatTicket {
  stationId: string;
  serviceType: string;
  status: TicketStatus;
  takenAt: Date;
  calledAt?: Date;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Queue.name) private queueModel: Model<QueueDocument>,
    @InjectModel(DeliverySlot.name)
    private deliveryModel: Model<DeliverySlotDocument>,
    private stationsService: StationsService,
  ) {}

  private resolveRange(query: AnalyticsQueryDto) {
    const to = query.to ? new Date(query.to) : new Date();
    const from = query.from
      ? new Date(query.from)
      : new Date(to.getTime() - 7 * 24 * 60 * 60 * 1000);
    return { from, to, stationId: query.stationId };
  }

  private startOfDay(date: Date): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private async getStations(stationId?: string): Promise<StationDocument[]> {
    if (stationId) {
      const station = await this.stationsService.findById(stationId);
      return station ? [station] : [];
    }
    return this.stationsService.findAll();
  }

  private flattenTickets(
    queues: QueueDocument[],
    stationId?: string,
    from?: Date,
    to?: Date,
  ): FlatTicket[] {
    const tickets: FlatTicket[] = [];
    for (const queue of queues) {
      const sid = queue.stationId.toString();
      if (stationId && sid !== stationId) continue;
      for (const ticket of queue.tickets) {
        const takenAt = new Date(ticket.takenAt);
        if (from && takenAt < from) continue;
        if (to && takenAt > to) continue;
        tickets.push({
          stationId: sid,
          serviceType: queue.serviceType,
          status: ticket.status,
          takenAt,
          calledAt: ticket.calledAt ? new Date(ticket.calledAt) : undefined,
        });
      }
    }
    return tickets;
  }

  async getOverview(query: AnalyticsQueryDto) {
    const { from, to, stationId } = this.resolveRange(query);
    const stations = await this.getStations(stationId);
    const queues = await this.queueModel.find({}).exec();

    const todayStart = this.startOfDay(new Date());
    const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const deliveryFilter: Record<string, unknown> = {};
    if (stationId) deliveryFilter.stationId = stationId;
    const allDeliveries = await this.deliveryModel.find(deliveryFilter).exec();

    const deliveriesInRange = allDeliveries.filter(
      (d) => d.scheduledAt >= from && d.scheduledAt <= to,
    );
    const deliveriesToday = allDeliveries.filter(
      (d) => d.scheduledAt >= todayStart,
    );
    const deliveriesThisWeek = allDeliveries.filter(
      (d) => d.scheduledAt >= weekStart,
    );

    const countByStatus = (items: DeliverySlotDocument[]) => {
      const counts: Record<string, number> = {};
      for (const d of items) {
        counts[d.status] = (counts[d.status] ?? 0) + 1;
      }
      return counts;
    };

    let totalActiveQueueTickets = 0;
    const stationSummaries = stations.map((station) => {
      const sid = station._id.toString();
      const stationQueues = queues.filter(
        (q) => q.stationId.toString() === sid,
      );
      const activeTickets = stationQueues
        .flatMap((q) => q.tickets)
        .filter((t) => ACTIVE_TICKET_STATUSES.includes(t.status));
      totalActiveQueueTickets += activeTickets.length;

      const activeDeliveries = allDeliveries.filter(
        (d) =>
          d.stationId.toString() === sid &&
          ACTIVE_DELIVERY_STATUSES.includes(d.status),
      ).length;

      return {
        stationId: sid,
        name: station.name,
        queueLength: activeTickets.length,
        activeDeliveries,
        deliveryBays: station.deliveryBays,
      };
    });

    return {
      dateRange: { from, to },
      totalActiveQueueTickets,
      totalStations: stations.length,
      deliveries: {
        today: {
          total: deliveriesToday.length,
          byStatus: countByStatus(deliveriesToday),
        },
        thisWeek: {
          total: deliveriesThisWeek.length,
          byStatus: countByStatus(deliveriesThisWeek),
        },
        inRange: {
          total: deliveriesInRange.length,
          byStatus: countByStatus(deliveriesInRange),
        },
      },
      stations: stationSummaries,
    };
  }

  async getKpis(query: AnalyticsQueryDto) {
    const { from, to, stationId } = this.resolveRange(query);
    const stations = await this.getStations(stationId);
    const queues = await this.queueModel.find({}).exec();
    const tickets = this.flattenTickets(queues, stationId, from, to);

    const waitedTickets = tickets.filter((t) => t.calledAt);
    const waitMinutes = waitedTickets.map(
      (t) => (t.calledAt!.getTime() - t.takenAt.getTime()) / 60_000,
    );
    const avgWaitTimeMinutes =
      waitMinutes.length > 0
        ? Math.round(
            (waitMinutes.reduce((a, b) => a + b, 0) / waitMinutes.length) * 10,
          ) / 10
        : 0;

    const perStationWait = stations.map((station) => {
      const sid = station._id.toString();
      const stationWaited = waitedTickets.filter((t) => t.stationId === sid);
      const mins = stationWaited.map(
        (t) => (t.calledAt!.getTime() - t.takenAt.getTime()) / 60_000,
      );
      return {
        stationId: sid,
        name: station.name,
        avgWaitTimeMinutes:
          mins.length > 0
            ? Math.round((mins.reduce((a, b) => a + b, 0) / mins.length) * 10) /
              10
            : 0,
        sampleSize: mins.length,
      };
    });

    let totalLaneCapacity = 0;
    let activeLaneUsage = 0;
    let totalDockCapacity = 0;
    let activeDockUsage = 0;

    for (const station of stations) {
      const sid = station._id.toString();
      const laneCap =
        station.services.reduce((sum, s) => sum + s.totalSlots, 0) || 3;
      totalLaneCapacity += laneCap;
      totalDockCapacity += station.deliveryBays;

      const stationQueues = queues.filter(
        (q) => q.stationId.toString() === sid,
      );
      activeLaneUsage += stationQueues
        .flatMap((q) => q.tickets)
        .filter((t) => ACTIVE_TICKET_STATUSES.includes(t.status)).length;

      const activeDeliveries = await this.deliveryModel.countDocuments({
        stationId: sid,
        status: { $in: ACTIVE_DELIVERY_STATUSES },
      });
      activeDockUsage += activeDeliveries;
    }

    const laneOccupancyRate =
      totalLaneCapacity > 0
        ? Math.round((activeLaneUsage / totalLaneCapacity) * 1000) / 10
        : 0;
    const dockOccupancyRate =
      totalDockCapacity > 0
        ? Math.round((activeDockUsage / totalDockCapacity) * 1000) / 10
        : 0;

    const hourCounts = Array.from({ length: 24 }, (_, h) => ({
      hour: h,
      count: 0,
    }));
    for (const t of tickets) {
      hourCounts[t.takenAt.getHours()].count += 1;
    }
    const peakHours = hourCounts
      .filter((h) => h.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((h) => ({
        hour: `${String(h.hour).padStart(2, '0')}h`,
        count: h.count,
      }));

    const noShowCount = tickets.filter(
      (t) => t.status === TicketStatus.NO_SHOW,
    ).length;
    const totalTickets = tickets.length;
    const noShowRate =
      totalTickets > 0
        ? Math.round((noShowCount / totalTickets) * 1000) / 10
        : 0;

    return {
      dateRange: { from, to },
      avgWaitTimeMinutes,
      perStationWait,
      laneOccupancyRate,
      dockOccupancyRate,
      activeLaneUsage,
      totalLaneCapacity,
      activeDockUsage,
      totalDockCapacity,
      peakHours,
      hourlyDistribution: hourCounts.map((h) => ({
        hour: `${String(h.hour).padStart(2, '0')}h`,
        count: h.count,
      })),
      noShowRate,
      noShowCount,
      totalTickets,
    };
  }
}
