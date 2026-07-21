export type ServiceType = 'vidange' | 'lavage' | 'controle_technique';

export type TicketStatus =
  | 'waiting'
  | 'called'
  | 'in_progress'
  | 'done'
  | 'no_show';

export type PaymentMethod = 'carte_agilis' | 'carte_bon' | 'bon_valeur';

export interface QueueTicket {
  id: string;
  ticketNumber: string;
  clientId: string;
  stationId: string;
  serviceType: ServiceType;
  status: TicketStatus;
  priority: number;
  isVirtual: boolean;
  paymentMethod: PaymentMethod;
  eta?: number;
  estimatedWaitMinutes: number;
  position: number;
  createdAt: string;
  calledAt?: string;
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

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  carte_agilis: 'Carte Agilis',
  carte_bon: 'Carte Bon',
  bon_valeur: 'Bon Valeur',
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  'carte_agilis',
  'carte_bon',
  'bon_valeur',
];

export const SERVICE_TYPES: ServiceType[] = [
  'vidange',
  'lavage',
  'controle_technique',
];
