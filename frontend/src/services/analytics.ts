import api from './api';
import type { AnalyticsKpis, AnalyticsOverview } from '../types/analytics';

export interface AnalyticsQuery {
  stationId?: string;
  from?: string;
  to?: string;
}

export async function getAnalyticsOverview(
  params?: AnalyticsQuery,
): Promise<AnalyticsOverview> {
  const response = await api.get<AnalyticsOverview>('/analytics/overview', { params });
  return response.data;
}

export async function getAnalyticsKpis(params?: AnalyticsQuery): Promise<AnalyticsKpis> {
  const response = await api.get<AnalyticsKpis>('/analytics/kpis', { params });
  return response.data;
}
