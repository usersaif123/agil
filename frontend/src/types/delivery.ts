export type DeliveryStatus =
  | 'booked'
  | 'en_route'
  | 'arrived'
  | 'unloading'
  | 'completed'
  | 'cancelled';

export type TruckType = 'fuel' | 'goods';

export interface DeliveryBooking {
  id: string;
  stationId: string;
  supplierId: string;
  bookedByUserId: string;
  truckPlate: string;
  driverName: string;
  driverPhone: string;
  scheduledAt: string;
  scheduledEnd: string;
  estimatedDurationMinutes: number;
  deliveryType: TruckType;
  status: DeliveryStatus;
  bayNumber: number;
  statusHistory: { status: DeliveryStatus; timestamp: string; note?: string }[];
  createdAt: string;
  updatedAt: string;
}

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  booked: 'Réservé',
  en_route: 'En route',
  arrived: 'Arrivé à la borne',
  unloading: 'Dépotage en cours',
  completed: 'Terminé',
  cancelled: 'Annulé',
};

export const TRUCK_TYPE_LABELS: Record<TruckType, string> = {
  fuel: 'Fuel tanker',
  goods: 'Goods truck',
};
