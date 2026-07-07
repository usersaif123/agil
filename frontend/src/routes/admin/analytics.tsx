import { createFileRoute, redirect } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/useAuthStore';
import { getStations } from '@/services/stations';
import { getAnalyticsOverview, getAnalyticsKpis } from '@/services/analytics';
import { SiteShell } from '@/components/site/SiteShell';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Clock, Gauge, UserX, TrendingUp, Building2, Truck } from 'lucide-react';

export const Route = createFileRoute('/admin/analytics')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user;
    if (!user) {
      throw redirect({ to: '/auth/login' });
    }
    if (user.role !== 'superadmin') {
      throw redirect({ to: '/dashboard' });
    }
  },
  head: () => ({
    meta: [{ title: 'Super Admin — Global Analytics' }],
  }),
  component: SuperAdminAnalyticsPage,
});

function SuperAdminAnalyticsPage() {
  const [stationId, setStationId] = useState<string>('');

  const { data: stations } = useQuery({
    queryKey: ['stations'],
    queryFn: getStations,
  });

  const queryParams = stationId ? { stationId } : undefined;

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['analytics', 'overview', stationId],
    queryFn: () => getAnalyticsOverview(queryParams),
    refetchInterval: 30_000,
  });

  const { data: kpis, isLoading: kpisLoading } = useQuery({
    queryKey: ['analytics', 'kpis', stationId],
    queryFn: () => getAnalyticsKpis(queryParams),
    refetchInterval: 60_000,
  });

  const loading = overviewLoading || kpisLoading;

  return (
    <SiteShell>
      <section className="border-b border-border bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-end sm:justify-between lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-sm border border-primary/30 bg-[color-mix(in_srgb,var(--agil-yellow)_12%,transparent)] px-3 py-1 text-xs font-semibold text-primary">
              Super Admin · Global view
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-foreground">Network analytics</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Live operational status and KPIs across all stations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="stationFilter" className="text-sm text-muted-foreground">
              Station
            </label>
            <select
              id="stationFilter"
              value={stationId}
              onChange={(e) => setStationId(e.target.value)}
              className="agil-select h-10"
            >
              <option value="">All stations</option>
              {stations?.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 lg:px-8">
        {loading && !overview && (
          <p className="text-sm text-muted-foreground">Loading analytics...</p>
        )}

        {overview && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">Live operations</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                icon={TrendingUp}
                label="Active queue tickets"
                value={String(overview.totalActiveQueueTickets)}
              />
              <KpiCard
                icon={Building2}
                label="Stations"
                value={String(overview.totalStations)}
              />
              <KpiCard
                icon={Truck}
                label="Deliveries today"
                value={String(overview.deliveries.today.total)}
              />
              <KpiCard
                icon={Truck}
                label="Deliveries this week"
                value={String(overview.deliveries.thisWeek.total)}
              />
            </div>

            <div className="agil-card p-5">
              <h3 className="text-sm font-semibold">Station status</h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 pr-4">Station</th>
                      <th className="pb-2 pr-4">Queue</th>
                      <th className="pb-2 pr-4">Active deliveries</th>
                      <th className="pb-2">Bays</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.stations.map((s) => (
                      <tr key={s.stationId} className="border-b border-border/50">
                        <td className="py-2.5 pr-4 font-medium">{s.name}</td>
                        <td className="py-2.5 pr-4">{s.queueLength}</td>
                        <td className="py-2.5 pr-4">{s.activeDeliveries}</td>
                        <td className="py-2.5">{s.deliveryBays}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {kpis && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">KPIs (last 7 days)</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                icon={Clock}
                label="Avg wait time"
                value={`${kpis.avgWaitTimeMinutes} min`}
              />
              <KpiCard
                icon={Gauge}
                label="Lane occupancy"
                value={`${kpis.laneOccupancyRate}%`}
              />
              <KpiCard
                icon={Gauge}
                label="Dock occupancy"
                value={`${kpis.dockOccupancyRate}%`}
              />
              <KpiCard
                icon={UserX}
                label="No-show rate"
                value={`${kpis.noShowRate}%`}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="agil-card p-5">
                <h3 className="text-sm font-semibold">Peak hours (ticket creation)</h3>
                <p className="text-xs text-muted-foreground">Busiest periods by hour of day</p>
                <div className="mt-4 h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={kpis.hourlyDistribution.filter((h) => h.count > 0)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="var(--chart-1)" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="agil-card p-5">
                <h3 className="text-sm font-semibold">Avg wait by station</h3>
                <p className="text-xs text-muted-foreground">Based on called tickets</p>
                <div className="mt-4 h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={kpis.perStationWait}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="avgWaitTimeMinutes"
                        stroke="var(--chart-1)"
                        fill="var(--chart-1)"
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="agil-card p-5">
      <div className="grid h-10 w-10 place-items-center rounded-sm bg-secondary text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <p className="kpi-value mt-4">{value}</p>
      <p className="kpi-label mt-1">{label}</p>
    </div>
  );
}
