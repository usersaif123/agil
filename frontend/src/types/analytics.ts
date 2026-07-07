export interface AnalyticsDateRange {
  from: string;
  to: string;
}

export interface StationSummary {
  stationId: string;
  name: string;
  queueLength: number;
  activeDeliveries: number;
  deliveryBays: number;
}

export interface AnalyticsOverview {
  dateRange: AnalyticsDateRange;
  totalActiveQueueTickets: number;
  totalStations: number;
  deliveries: {
    today: { total: number; byStatus: Record<string, number> };
    thisWeek: { total: number; byStatus: Record<string, number> };
    inRange: { total: number; byStatus: Record<string, number> };
  };
  stations: StationSummary[];
}

export interface AnalyticsKpis {
  dateRange: AnalyticsDateRange;
  avgWaitTimeMinutes: number;
  perStationWait: {
    stationId: string;
    name: string;
    avgWaitTimeMinutes: number;
    sampleSize: number;
  }[];
  laneOccupancyRate: number;
  dockOccupancyRate: number;
  activeLaneUsage: number;
  totalLaneCapacity: number;
  activeDockUsage: number;
  totalDockCapacity: number;
  peakHours: { hour: string; count: number }[];
  hourlyDistribution: { hour: string; count: number }[];
  noShowRate: number;
  noShowCount: number;
  totalTickets: number;
}
