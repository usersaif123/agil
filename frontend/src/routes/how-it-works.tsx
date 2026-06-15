import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Smartphone, MapPin, ListOrdered, CheckCircle2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/SiteShell";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How it works — Agil Smart Station" },
      {
        name: "description",
        content:
          "From booking to auto check-in to a calmer station floor — see how Agil Smart Station moves clients and suppliers through every step.",
      },
      { property: "og:title", content: "How it works — Agil Smart Station" },
      {
        property: "og:description",
        content: "The end-to-end flow for clients, suppliers and managers.",
      },
    ],
  }),
  component: HowItWorks,
});

const clientSteps = [
  { icon: Smartphone, title: "Reserve or take a ticket", desc: "Pick a service and slot, or pull a virtual ticket from anywhere with an ETA." },
  { icon: MapPin, title: "Arrive & auto check-in", desc: "Geofencing detects arrival within the station radius and checks you in automatically." },
  { icon: ListOrdered, title: "Track your live position", desc: "Watch your ticket move up in real time with an honest wait-time estimate." },
  { icon: CheckCircle2, title: "Get served on time", desc: "The manager calls your number — smart ordering keeps the lane flowing." },
];

const supplierSteps = [
  { icon: Truck, title: "Pick a delivery window", desc: "A heatmap calendar shows busy vs. open bays so you book the right slot." },
  { icon: MapPin, title: "Drive in tracked", desc: "Update status from Booked to En route to Arrived — the station is ready for you." },
  { icon: CheckCircle2, title: "Unload & confirm", desc: "Bay assignment, unloading and completion are logged with a full status history." },
];

function HowItWorks() {
  return (
    <SiteShell>
      <section className="bg-hero">
        <div className="mx-auto max-w-7xl px-5 py-20 text-center lg:px-8 lg:py-28">
          <span className="text-sm font-semibold uppercase tracking-widest text-accent">
            How it works
          </span>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-bold text-primary-foreground sm:text-5xl">
            A smoother journey for both sides of the pump
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-primary-foreground/75">
            Two coordinated flows — one for drivers, one for suppliers — meet on a single
            real-time station floor.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <h2 className="text-2xl font-bold text-foreground">For clients</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {clientSteps.map((s, i) => (
            <div key={s.title} className="relative rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
              <span className="font-display text-xs font-bold text-muted-foreground">
                STEP {String(i + 1).padStart(2, "0")}
              </span>
              <div className="mt-4 grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary">
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-16 text-2xl font-bold text-foreground">For suppliers</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {supplierSteps.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
              <span className="font-display text-xs font-bold text-muted-foreground">
                STEP {String(i + 1).padStart(2, "0")}
              </span>
              <div className="mt-4 grid h-11 w-11 place-items-center rounded-xl bg-accent-gradient text-accent-foreground">
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 pb-24 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl border border-border bg-secondary/40 px-6 py-14 text-center sm:px-12">
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
            Want to see the manager's view?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            Open the live demo to explore the real-time queue board and analytics.
          </p>
          <Button variant="hero" size="lg" className="mt-7" asChild>
            <Link to="/dashboard">
              Open live demo <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
