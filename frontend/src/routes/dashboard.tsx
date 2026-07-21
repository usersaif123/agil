import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/useAuthStore";
import { getStations } from "@/services/stations";
import { JoinQueueForm } from "@/components/queue/JoinQueueForm";
import { ClientQueuePanel } from "@/components/queue/ClientQueuePanel";
import { AgentQueuePanel } from "@/components/queue/AgentQueuePanel";
import { AgentTicketHistory } from "@/components/queue/AgentTicketHistory";
import { ManagerQueueLanes } from "@/components/queue/ManagerQueueLanes";
import { getAgentAverageRating } from "@/services/queue";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  MapPin,
  UserCheck,
  Star,
  Clock,
  UserX,
  Gauge,
  TrendingUp,
  AlertTriangle,
  Crown,
} from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";
import { NearbyStationsMap } from "@/components/stations/NearbyStationsMap";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: () => {
    const user = useAuthStore.getState().user;
    if (!user) {
      throw redirect({ to: "/auth/login" });
    }
    if (user.role === "superadmin") {
      throw redirect({ to: "/admin/analytics" });
    }
    // Only manager, client and agent guichet can access dashboard
    if (!["manager", "client", "agent_guichet"].includes(user.role)) {
      throw redirect({ to: "/auth/login" });
    }
  },
  head: () => ({
    meta: [
      { title: "Dashboard — Agil Smart Station" },
      {
        name: "description",
        content: "Your Agil Smart Station personalized dashboard.",
      },
    ],
  }),
  component: Dashboard,
});

const kpis = [
  { icon: Clock, label: "Avg wait time", value: "8.4 min", delta: "−42%", good: true },
  { icon: UserX, label: "No-show rate", value: "3.1%", delta: "−68%", good: true },
  { icon: Gauge, label: "Bay occupancy", value: "76%", delta: "+12%", good: true },
  { icon: TrendingUp, label: "Tickets today", value: "1,284", delta: "+9%", good: true },
];

const traffic = [
  { h: "07h", v: 22 }, { h: "08h", v: 41 }, { h: "09h", v: 38 }, { h: "10h", v: 30 },
  { h: "11h", v: 34 }, { h: "12h", v: 52 }, { h: "13h", v: 48 }, { h: "14h", v: 33 },
  { h: "15h", v: 29 }, { h: "16h", v: 44 }, { h: "17h", v: 61 }, { h: "18h", v: 57 },
];

const services = [
  { name: "Vidange", v: 46 },
  { name: "Lavage", v: 31 },
  { name: "Contrôle", v: 23 },
];

const bays = [
  { bay: "Bay 1", supplier: "STIR Fuel", status: "Unloading", tone: "success" as const },
  { bay: "Bay 2", supplier: "Total Logistics", status: "En route", tone: "warning" as const },
  { bay: "Bay 3", supplier: "Free", status: "Available", tone: "muted" as const },
];

const alerts = [
  { icon: AlertTriangle, text: "Low fuel level — prioritize next fuel delivery", tone: "warning" },
  { icon: Crown, text: "VIP client B-019 waiting in Lavage", tone: "accent" },
  { icon: UserX, text: "Ticket A-051 marked no-show — slot freed", tone: "muted" },
];

function Dashboard() {
  const user = useAuthStore((state) => state.user);

  if (!user) return null;

  if (user.role === 'client') {
    return <ClientDashboard />;
  }

  if (user.role === 'manager') {
    return <ManagerDashboard />;
  }

  if (user.role === 'supplier') {
    return <SupplierDashboard />;
  }

  if (user.role === 'agent_guichet') {
    return <AgentDashboard />;
  }

  return <div>Role not supported</div>;
}

function AgentDashboard() {
  const user = useAuthStore((state) => state.user);
  const { data: stations } = useQuery({
    queryKey: ['stations'],
    queryFn: getStations,
  });
  const myStation = stations?.find((s) => s._id === user?.stationId);
  const stationId = myStation?._id;

  const { data: avgRating } = useQuery({
    queryKey: ['agent-rating', user?.id],
    queryFn: () => getAgentAverageRating(user?.id || ''),
    enabled: !!user?.id,
  });

  return (
    <SiteShell>
      <section className="relative overflow-hidden border-b border-border bg-[var(--bg-surface)]">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, var(--text-primary) 1px, transparent 0)', backgroundSize: '24px 24px' }} />
        <div className="relative mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="kpi-label">Agent Guichet Dashboard</p>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                {myStation ? myStation.name : 'Station'}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-primary" />
                  {myStation ? myStation.address : 'Loading station...'}
                </span>
                <span className="hidden h-4 w-px bg-border sm:block" />
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-primary" />
                  {user?.firstName} {user?.lastName}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {avgRating && avgRating.count > 0 && (
                <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/40 px-4 py-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= Math.round(avgRating.average)
                            ? 'fill-[var(--agil-yellow)] text-[var(--agil-yellow)]'
                            : 'fill-none text-muted-foreground'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-foreground">{avgRating.average}</span>
                  <span className="text-xs text-muted-foreground">({avgRating.count} reviews)</span>
                </div>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-[color-mix(in_srgb,var(--agil-yellow)_10%,transparent)] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Counter {user?.counterNumber ?? '-'}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">
        {stationId ? (
          <>
            <AgentQueuePanel stationId={stationId} />
            <AgentTicketHistory stationId={stationId} />
          </>
        ) : (
          <div className="agil-card p-8 text-center">
            <p className="text-sm text-muted-foreground">No station assigned to your account.</p>
          </div>
        )}
      </div>
    </SiteShell>
  );
}

function ClientDashboard() {
  const { data: stations, isLoading } = useQuery({
    queryKey: ['stations'],
    queryFn: getStations,
  });
  const station = stations?.[0];
  const stationId = station?._id;

  return (
    <SiteShell>
      <section className="border-b border-border bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
          <p className="kpi-label">Client</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-muted-foreground">
            {station ? station.name : 'Loading station...'}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 lg:px-8">
        {stationId && (
          <div>
            <h2 className="font-display text-lg font-semibold">Your tickets</h2>
            <div className="mt-4">
              <ClientQueuePanel stations={stations ?? []} />
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="agil-card p-6">
            <h2 className="font-display font-semibold">Take a Ticket</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Join the virtual queue for station services.
            </p>
        {isLoading || !stationId ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
        ) : (
          <div className="mt-4">
            <JoinQueueForm stations={stations} />
          </div>
        )}
          </div>
          <div className="agil-card p-6">
            <h2 className="font-display font-semibold">Book Appointment</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Schedule a service for a specific time.
            </p>
            <Button variant="outline" className="mt-4 w-full" disabled>
              Coming soon
            </Button>
          </div>
        </div>

        {!isLoading && stations && stations.length > 0 && (
          <div>
            <NearbyStationsMap stations={stations} />
          </div>
        )}
      </div>
    </SiteShell>
  );
}

function SupplierDashboard() {
  return (
    <SiteShell>
      <section className="border-b border-border bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
          <p className="kpi-label">Fournisseur</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Supplier portal</h1>
          <p className="mt-2 text-muted-foreground">
            Manage your deliveries and reserve station bays.
          </p>
          <Button className="mt-6" asChild>
            <Link to="/supplier/deliveries">Book a delivery slot</Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}

function ManagerDashboard() {
  const { data: stations } = useQuery({
    queryKey: ['stations'],
    queryFn: getStations,
  });
  const station = stations?.[0];
  const stationId = station?._id;

  return (
    <SiteShell>
      <section className="border-b border-border bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-end sm:justify-between lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-sm border border-[color-mix(in_srgb,var(--success)_35%,transparent)] bg-[color-mix(in_srgb,var(--success)_12%,transparent)] px-3 py-1 text-xs font-semibold text-[var(--success)]">
              <span className="h-2 w-2 motion-safe:animate-pulse rounded-full bg-[var(--success)]" /> Live · {station?.name ?? 'Station'}
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-foreground">Manager dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Real-time queue lanes, delivery bays and station analytics.
            </p>
          </div>
          <Button variant="hero" disabled>
            Call next across lanes
          </Button>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">
        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="agil-card p-5">
              <div className="flex items-center justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-sm bg-secondary text-primary">
                  <k.icon className="h-5 w-5" />
                </div>
                <span className="rounded-sm bg-[color-mix(in_srgb,var(--success)_12%,transparent)] px-2 py-0.5 text-xs font-semibold text-[var(--success)]">
                  {k.delta}
                </span>
              </div>
              <p className="kpi-value mt-4">{k.value}</p>
              <p className="kpi-label mt-1">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="agil-card p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">Hourly traffic</h3>
            <p className="text-xs text-muted-foreground">Vehicles served per hour today</p>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={traffic} margin={{ left: -20, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="h" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 2,
                      fontSize: 12,
                      color: "var(--popover-foreground)",
                    }}
                  />
                  <Area type="monotone" dataKey="v" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#g1)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="agil-card p-5">
            <h3 className="text-sm font-semibold text-foreground">Service mix</h3>
            <p className="text-xs text-muted-foreground">Share of tickets by service</p>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={services} margin={{ left: -20, right: 8, top: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: "var(--secondary)" }}
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 2,
                      fontSize: 12,
                      color: "var(--popover-foreground)",
                    }}
                  />
                  <Bar dataKey="v" fill="var(--chart-1)" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Queue lanes + side panel */}
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">Live queue lanes</h3>
            {stationId ? (
              <ManagerQueueLanes stationId={stationId} />
            ) : (
              <p className="text-sm text-muted-foreground">Loading station...</p>
            )}
          </div>

          <div className="space-y-4">
            {/* Alerts */}
            <div className="agil-card p-5">
              <h3 className="text-sm font-semibold text-foreground">Alerts</h3>
              <ul className="mt-3 space-y-2.5">
                {alerts.map((a, i) => (
                  <li key={i} className="flex items-start gap-3 rounded-sm bg-secondary/50 p-3 text-sm">
                    <a.icon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        a.tone === "warning" ? "text-warning" : a.tone === "accent" ? "text-accent" : "text-muted-foreground"
                      }`}
                    />
                    <span className="text-foreground">{a.text}</span>
                  </li>
                ))}
              </ul>

              <h3 className="mb-4 mt-8 text-sm font-semibold text-foreground">Delivery Bays</h3>
              <div className="space-y-3">
                {bays.map((bay) => (
                  <div key={bay.bay} className="flex items-center justify-between rounded-sm border border-border bg-secondary/30 p-3 text-xs">
                    <div>
                      <p className="font-bold text-foreground">{bay.bay}</p>
                      <p className="text-[0.65rem] text-muted-foreground">{bay.supplier}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-tight ${
                      bay.tone === 'success' ? 'bg-success/15 text-success' : 
                      bay.tone === 'warning' ? 'bg-warning/15 text-warning-foreground' : 
                      'bg-muted-foreground/15 text-muted-foreground'
                    }`}>
                      {bay.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
