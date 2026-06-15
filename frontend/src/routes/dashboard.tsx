import { createFileRoute, redirect } from "@tanstack/react-router";
import { useAuthStore } from "@/store/useAuthStore";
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
  Clock,
  UserX,
  Gauge,
  TrendingUp,
  AlertTriangle,
  Crown,
  PhoneCall,
} from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: () => {
    const user = useAuthStore.getState().user;
    if (!user) {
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

const lanes = [
  {
    name: "Vidange",
    serving: "A-054",
    queue: [
      { t: "A-055", who: "Standard", w: "6 min" },
      { t: "A-056", who: "VIP", w: "9 min", vip: true },
      { t: "A-057", who: "Standard", w: "14 min" },
    ],
  },
  {
    name: "Lavage",
    serving: "B-018",
    queue: [
      { t: "B-019", who: "Gold", w: "4 min", vip: true },
      { t: "B-020", who: "Standard", w: "10 min" },
    ],
  },
  {
    name: "Contrôle",
    serving: "C-007",
    queue: [
      { t: "C-008", who: "Standard", w: "11 min" },
      { t: "C-009", who: "Standard", w: "18 min" },
    ],
  },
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

  if (user.role === 'manager' || user.role === 'superadmin') {
    return <ManagerDashboard />;
  }

  if (user.role === 'supplier') {
    return <SupplierDashboard />;
  }

  return <div>Role not supported</div>;
}

function ClientDashboard() {
  return (
    <SiteShell>
      <div className="container py-8">
        <h1 className="text-3xl font-bold">Welcome, Client</h1>
        <p className="mt-4">Your current tickets and appointments will appear here.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border bg-card p-6 shadow-card">
            <h2 className="font-semibold">Take a Ticket</h2>
            <p className="mt-2 text-sm text-muted-foreground">Join the virtual queue for station services.</p>
            <Button className="mt-4 w-full">Join Queue</Button>
          </div>
          <div className="rounded-xl border bg-card p-6 shadow-card">
            <h2 className="font-semibold">Book Appointment</h2>
            <p className="mt-2 text-sm text-muted-foreground">Schedule a service for a specific time.</p>
            <Button variant="outline" className="mt-4 w-full">Book Now</Button>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}

function SupplierDashboard() {
  return (
    <SiteShell>
      <div className="container py-8">
        <h1 className="text-3xl font-bold">Supplier Portal</h1>
        <p className="mt-4">Manage your deliveries and fleet.</p>
      </div>
    </SiteShell>
  );
}

function ManagerDashboard() {
  return (
    <SiteShell>
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-end sm:justify-between lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-success/15 px-3 py-1 text-xs font-medium text-success">
              <span className="h-2 w-2 animate-pulse rounded-full bg-success" /> Live · Station El Menzah
            </span>
            <h1 className="mt-3 text-3xl font-bold text-foreground">Manager dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Real-time queue lanes, delivery bays and station analytics.
            </p>
          </div>
          <Button variant="hero">Call next across lanes</Button>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">
        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-secondary text-primary">
                  <k.icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">
                  {k.delta}
                </span>
              </div>
              <p className="mt-4 font-display text-2xl font-bold text-foreground">{k.value}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] lg:col-span-2">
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
                      borderRadius: 12,
                      fontSize: 12,
                      color: "var(--popover-foreground)",
                    }}
                  />
                  <Area type="monotone" dataKey="v" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#g1)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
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
                      borderRadius: 12,
                      fontSize: 12,
                      color: "var(--popover-foreground)",
                    }}
                  />
                  <Bar dataKey="v" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Queue lanes + side panel */}
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">Live queue lanes</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              {lanes.map((lane) => (
                <div key={lane.name} className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{lane.name}</p>
                  <div className="mt-2 rounded-xl bg-hero p-4 text-center">
                    <p className="text-[0.6rem] uppercase tracking-wider text-primary-foreground/60">Serving</p>
                    <p className="font-display text-2xl font-bold text-accent">{lane.serving}</p>
                  </div>
                  <div className="mt-3 space-y-2">
                    {lane.queue.map((q) => (
                      <div
                        key={q.t}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                          q.vip ? "border-accent/40 bg-accent/10" : "border-border bg-secondary/50"
                        }`}
                      >
                        <span className="font-semibold text-foreground">{q.t}</span>
                        <span className={q.vip ? "font-semibold text-accent-foreground" : "text-muted-foreground"}>
                          {q.who}
                        </span>
                        <span className="text-muted-foreground">{q.w}</span>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" size="sm" className="mt-3 w-full">
                    <PhoneCall className="h-3.5 w-3.5" /> Call next
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {/* Alerts */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <h3 className="text-sm font-semibold text-foreground">Alerts</h3>
              <ul className="mt-3 space-y-2.5">
                {alerts.map((a, i) => (
                  <li key={i} className="flex items-start gap-3 rounded-xl bg-secondary/50 p-3 text-sm">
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
                  <div key={bay.bay} className="flex items-center justify-between rounded-xl border border-border bg-secondary/30 p-3 text-xs">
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
