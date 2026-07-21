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

export async function declineTicket(ticketId: string): Promise<QueueTicket> {
  const response = await api.patch<QueueTicket>(`/queue/${ticketId}/decline`);
  return response.data;
}

export async function cancelTicket(ticketId: string): Promise<QueueTicket> {
  const response = await api.delete<QueueTicket>(`/queue/${ticketId}`);
  return response.data;
}

export async function createRating(data: {
  ticketId: string;
  agentId: string;
  rating: number;
  comment?: string;
}): Promise<unknown> {
  const response = await api.post('/ratings', data);
  return response.data;
}

export async function getAgentAverageRating(agentId: string): Promise<{ average: number; count: number }> {
  const response = await api.get(`/ratings/agent/${agentId}/average`);
  return response.data;
}
