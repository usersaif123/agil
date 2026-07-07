export type ServiceType = 'vidange' | 'lavage' | 'controle_technique';

export type TicketStatus =
  | 'waiting'
  | 'called'
  | 'in_progress'
  | 'done'
  | 'no_show';

export interface QueueTicket {
  id: string;
  ticketNumber: string;
  clientId: string;
  stationId: string;
  serviceType: ServiceType;
  status: TicketStatus;
  priority: number;
  isVirtual: boolean;
  eta?: number;
  estimatedWaitMinutes: number;
  position: number;
  createdAt: string;
  calledAt?: string;
  client?: {
    firstName: string;
    lastName: string;
    loyaltyTier: string;
  };
}

export interface QueueLane {
  serviceType: ServiceType;
  currentlyServing: string | null;
  avgServiceTimeMinutes: number;
  waitingCount: number;
  tickets: QueueTicket[];
}

export interface StationQueuesResponse {
  stationId: string;
  lanes: QueueLane[];
}

export interface Station {
  _id: string;
  name: string;
  address: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export const SERVICE_LABELS: Record<ServiceType, string> = {
  vidange: 'Vidange',
  lavage: 'Lavage',
  controle_technique: 'Contrôle technique',
};

export const SERVICE_TYPES: ServiceType[] = [
  'vidange',
  'lavage',
  'controle_technique',
];
