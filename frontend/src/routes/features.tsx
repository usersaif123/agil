import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarClock,
  Users,
  Truck,
  BarChart3,
  MapPin,
  BellRing,
  ArrowRight,
  Crown,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/SiteShell";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Platform — Agil Smart Station" },
      {
        name: "description",
        content:
          "Explore the Agil Smart Station platform: smart booking, virtual queues, supplier delivery scheduling, geofencing, notifications and live analytics.",
      },
      { property: "og:title", content: "Platform — Agil Smart Station" },
      {
        property: "og:description",
        content:
          "Smart booking, virtual queues, supplier deliveries, geofencing and analytics in one platform.",
      },
    ],
  }),
  component: Features,
});

const modules = [
  {
    icon: CalendarClock,
    title: "Appointments & slots",
    desc: "Real availability per service and time window, with capacity-aware slot management.",
    items: ["Service-aware durations", "Capacity & operating hours", "Status lifecycle tracking"],
  },
  {
    icon: Users,
    title: "Virtual queue engine",
    desc: "A smart queue that blends physical and virtual tickets with loyalty-aware priority.",
    items: ["Remote ticketing with ETA", "VIP / Gold priority scoring", "Live wait-time estimates"],
  },
  {
    icon: Truck,
    title: "Supplier deliveries",
    desc: "Give fournisseurs a self-serve portal to schedule deliveries against bay capacity.",
    items: ["Truck & driver profiles", "Bay heatmap booking", "En route → unloading status"],
  },
  {
    icon: MapPin,
    title: "Geofencing",
    desc: "Server-side proximity detection that checks clients in the moment they arrive.",
    items: ["Haversine proximity", "Configurable radius", "Auto check-in events"],
  },
  {
    icon: BellRing,
    title: "Notifications",
    desc: "Timely reminders and automated no-show handling keep slots productive.",
    items: ["J-1 & H-1 reminders", "Push + SMS delivery", "Auto no-show release"],
  },
  {
    icon: BarChart3,
    title: "Analytics",
    desc: "Aggregation-pipeline KPIs for managers and a global cockpit for HQ.",
    items: ["Avg wait & no-show rate", "Peak-hour heatmaps", "Bay occupancy %"],
  },
];

const highlights = [
  { icon: Radio, title: "Real-time by default", desc: "Socket.io rooms scoped per station keep every screen in sync without leaks." },
  { icon: Crown, title: "Loyalty-aware ordering", desc: "VIP, Gold and urgent fuel deliveries are prioritized by a transparent score." },
  { icon: ShieldCheck, title: "Role-based access", desc: "Client, supplier, manager and super-admin each get a scoped, guarded surface." },
];

function Features() {
  return (
    <SiteShell>
      <section className="bg-hero">
        <div className="mx-auto max-w-7xl px-5 py-20 text-center lg:px-8 lg:py-28">
          <span className="text-sm font-semibold uppercase tracking-widest text-accent">
            The platform
          </span>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-bold text-primary-foreground sm:text-5xl">
            Every module, working as one flow
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-primary-foreground/75">
            Agil Smart Station connects booking, queues, deliveries and insight into a single,
            real-time operating layer for your stations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <div
              key={m.title}
              className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
            >
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent-gradient text-accent-foreground">
                <m.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">{m.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{m.desc}</p>
              <ul className="mt-4 space-y-2 border-t border-border pt-4">
                {m.items.map((i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {highlights.map((h) => (
              <div key={h.title} className="rounded-2xl border border-border bg-card p-6">
                <h.icon className="h-6 w-6 text-accent" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">{h.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{h.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-center gap-4 text-center">
            <h2 className="text-2xl font-bold text-foreground">See it on a real station floor</h2>
            <Button variant="hero" size="lg" asChild>
              <Link to="/dashboard">
                Open the live demo <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
