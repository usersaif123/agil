import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarClock,
  Users,
  Truck,
  BarChart3,
  MapPin,
  BellRing,
  ArrowRight,
  Clock,
  ShieldCheck,
  Sparkles,
  CircleCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/SiteShell";
import heroImg from "@/assets/hero-station.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Agil Smart Station — Smarter flow for every fuel stop" },
      {
        name: "description",
        content:
          "Cut waiting time, eliminate no-shows and orchestrate supplier deliveries with Agil Smart Station — booking, virtual queues and live analytics for fuel stations in Tunisia.",
      },
      { property: "og:title", content: "Agil Smart Station" },
      {
        property: "og:description",
        content:
          "Smart booking, virtual queues and supplier scheduling for Agil fuel stations.",
      },
      { property: "og:image", content: heroImg },
      { property: "twitter:image", content: heroImg },
    ],
  }),
  component: Index,
});

const stats = [
  { value: "−42%", label: "average wait time" },
  { value: "−68%", label: "client no-shows" },
  { value: "3.4k", label: "tickets / day" },
  { value: "24/7", label: "live monitoring" },
];

const features = [
  {
    icon: CalendarClock,
    title: "Smart appointment booking",
    desc: "Clients reserve a service slot — vidange, lavage or contrôle technique — and get a confirmed window with live availability.",
  },
  {
    icon: Users,
    title: "Virtual queue & tickets",
    desc: "Take a remote ticket, set your ETA and watch your position update in real time. VIP & loyalty tiers are prioritized automatically.",
  },
  {
    icon: Truck,
    title: "Supplier delivery slots",
    desc: "Fournisseurs book delivery bays from a heatmap calendar and track every truck: Booked → En route → Arrived → Unloading → Done.",
  },
  {
    icon: BarChart3,
    title: "Real-time analytics",
    desc: "Managers see avg wait, no-show rate, peak hours and bay occupancy — powered by live aggregation, not guesswork.",
  },
  {
    icon: MapPin,
    title: "Geofenced auto check-in",
    desc: "When a client enters the station perimeter, the system checks them in automatically using server-side Haversine proximity.",
  },
  {
    icon: BellRing,
    title: "Smart notifications",
    desc: "J-1 and H-1 reminders by push & SMS, plus automatic no-show detection that frees the slot and alerts the manager.",
  },
];

const roles = [
  {
    tag: "Client",
    title: "Skip the line, not the service",
    points: ["Book or take a virtual ticket", "Live position & wait estimate", "\u201cI'll arrive in X min\u201d hold"],
  },
  {
    tag: "Fournisseur",
    title: "Deliver on schedule, every time",
    points: ["Manage trucks & drivers", "Reserve delivery bays", "Live delivery status tracking"],
  },
  {
    tag: "Gérant",
    title: "Run a calmer station floor",
    points: ["Per-lane queue monitor", "Call next & validate", "No-show & VIP alerts"],
  },
  {
    tag: "Super Admin",
    title: "Steer the whole network",
    points: ["All stations at a glance", "Global KPI reports", "Roles & configuration"],
  },
];

const steps = [
  { n: "01", title: "Reserve or take a ticket", desc: "Clients book a slot or pull a virtual ticket from anywhere." },
  { n: "02", title: "Arrive & auto check-in", desc: "Geofencing detects arrival and slots them into the live queue." },
  { n: "03", title: "Get served on time", desc: "Smart ordering keeps lanes flowing; managers call the next car." },
];

function Index() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero">
        <div className="absolute inset-0 opacity-40 mix-blend-overlay">
          <img
            src={heroImg}
            alt="Agil smart fuel station with a live digital queue at dusk"
            width={1920}
            height={1080}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.2_0.04_225)] via-transparent to-transparent" />

        <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-20 lg:px-8 lg:pb-32 lg:pt-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-xs font-medium text-primary-foreground/90 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              The flow operating system for Agil stations
            </span>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] text-primary-foreground sm:text-5xl lg:text-6xl">
              Smarter flow for{" "}
              <span className="text-gradient-accent">every fuel stop.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-primary-foreground/75">
              Agil Smart Station orchestrates customers, queues and supplier deliveries
              in real time — so drivers wait less, suppliers arrive on time, and managers
              stay in control across Tunisia.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button variant="hero" size="xl" asChild>
                <Link to="/contact">
                  Book a demo <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outlineLight" size="xl" asChild>
                <Link to="/dashboard">See the live board</Link>
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-primary-foreground/70">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" /> Role-based & secure
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" /> Real-time updates
              </span>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative border-t border-primary-foreground/10 bg-primary-foreground/5 backdrop-blur">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-primary-foreground/10 px-5 lg:grid-cols-4 lg:px-8">
            {stats.map((s) => (
              <div key={s.label} className="px-2 py-6 text-center sm:py-8">
                <div className="font-display text-3xl font-bold text-accent">{s.value}</div>
                <div className="mt-1 text-xs uppercase tracking-wider text-primary-foreground/60">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-widest text-accent">
            One platform
          </span>
          <h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
            Everything a station needs to keep moving
          </h2>
          <p className="mt-4 text-muted-foreground">
            From the first booking to the last delivery, every interaction is connected,
            measured and optimized.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:border-accent/40"
            >
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-accent-gradient group-hover:text-accent-foreground">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <span className="text-sm font-semibold uppercase tracking-widest text-accent">
              Built for everyone
            </span>
            <h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
              One station, four tailored experiences
            </h2>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {roles.map((r) => (
              <div
                key={r.tag}
                className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
              >
                <span className="w-fit rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent-foreground">
                  {r.tag}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{r.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {r.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="text-sm font-semibold uppercase tracking-widest text-accent">
              How it works
            </span>
            <h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
              From driveway to done in three steps
            </h2>
            <div className="mt-10 space-y-8">
              {steps.map((s) => (
                <div key={s.n} className="flex gap-5">
                  <span className="font-display text-2xl font-bold text-gradient-accent">
                    {s.n}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{s.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="default" className="mt-10" asChild>
              <Link to="/how-it-works">
                Explore the full flow <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Mini live queue card */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-elegant)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Lane · Vidange
                </p>
                <p className="font-display text-sm font-semibold text-foreground">Live queue</p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-success/15 px-3 py-1 text-xs font-medium text-success">
                <span className="h-2 w-2 animate-pulse rounded-full bg-success" /> Live
              </span>
            </div>

            <div className="mt-5 rounded-2xl bg-hero p-6 text-center">
              <p className="text-xs uppercase tracking-wider text-primary-foreground/60">
                Now serving
              </p>
              <p className="mt-1 font-display text-5xl font-bold text-accent">A-054</p>
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                { t: "A-055", n: "You", w: "~6 min", hot: true },
                { t: "A-056", n: "Standard", w: "~12 min" },
                { t: "A-057", n: "VIP · priority", w: "~9 min", vip: true },
              ].map((row) => (
                <div
                  key={row.t}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                    row.hot ? "border-accent/50 bg-accent/10" : "border-border bg-secondary/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-sm font-bold text-foreground">{row.t}</span>
                    <span
                      className={`text-xs ${row.vip ? "font-semibold text-accent-foreground" : "text-muted-foreground"}`}
                    >
                      {row.n}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">{row.w}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-24 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-hero px-6 py-16 text-center shadow-[var(--shadow-elegant)] sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold text-primary-foreground sm:text-4xl">
            Ready to give your stations a smarter flow?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/75">
            See Agil Smart Station running on a real station floor. Book a guided demo with
            our team in minutes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button variant="hero" size="xl" asChild>
              <Link to="/contact">
                Book a demo <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outlineLight" size="xl" asChild>
              <Link to="/features">Explore the platform</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
