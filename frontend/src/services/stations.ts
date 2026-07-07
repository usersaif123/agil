import api from './api';
import type { Station } from '../types/queue';

export async function getStations(): Promise<Station[]> {
  const response = await api.get<Station[]>('/stations');
  return response.data;
}
