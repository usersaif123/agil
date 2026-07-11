import api from './api';
import type { QueueTicket, ServiceType, StationQueuesResponse, PaymentMethod } from '../types/queue';

export async function joinQueue(data: {
  stationId: string;
  serviceType: ServiceType;
  paymentMethod: PaymentMethod;
  estimatedArrivalMinutes?: number;
}): Promise<QueueTicket> {
  const response = await api.post<QueueTicket>('/queue', data);
  return response.data;
}

export async function getStationQueues(
  stationId: string,
  serviceType?: ServiceType,
): Promise<StationQueuesResponse> {
  const response = await api.get<StationQueuesResponse>('/queue', {
    params: { stationId, serviceType },
  });
  return response.data;
}

export async function getTicket(ticketId: string): Promise<QueueTicket> {
  const response = await api.get<QueueTicket>(`/queue/${ticketId}`);
  return response.data;
}

export async function callTicket(ticketId: string): Promise<QueueTicket> {
  const response = await api.patch<QueueTicket>(`/queue/${ticketId}/call`);
  return response.data;
}

export async function completeTicket(ticketId: string): Promise<QueueTicket> {
  const response = await api.patch<QueueTicket>(`/queue/${ticketId}/complete`);
  return response.data;
}

export async function cancelTicket(ticketId: string): Promise<QueueTicket> {
  const response = await api.delete<QueueTicket>(`/queue/${ticketId}`);
  return response.data;
}
