import api from './api';
import type { DeliveryBooking, DeliveryStatus, TruckType } from '../types/delivery';

export async function createDelivery(data: {
  stationId: string;
  scheduledAt: string;
  estimatedDurationMinutes?: number;
  deliveryType: TruckType;
  truckPlate: string;
  driverName: string;
  driverPhone: string;
}): Promise<DeliveryBooking> {
  const response = await api.post<DeliveryBooking>('/deliveries', data);
  return response.data;
}

export async function getDeliveries(stationId?: string): Promise<DeliveryBooking[]> {
  const response = await api.get<DeliveryBooking[]>('/deliveries', {
    params: stationId ? { stationId } : undefined,
  });
  return response.data;
}

export async function getDelivery(id: string): Promise<DeliveryBooking> {
  const response = await api.get<DeliveryBooking>(`/deliveries/${id}`);
  return response.data;
}

export async function updateDeliveryStatus(
  id: string,
  status: DeliveryStatus,
  note?: string,
): Promise<DeliveryBooking> {
  const response = await api.patch<DeliveryBooking>(`/deliveries/${id}/status`, {
    status,
    note,
  });
  return response.data;
}

export async function cancelDelivery(id: string): Promise<DeliveryBooking> {
  const response = await api.delete<DeliveryBooking>(`/deliveries/${id}`);
  return response.data;
}
