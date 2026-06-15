import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, MapPin, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SiteShell } from "@/components/site/SiteShell";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & demo — Agil Smart Station" },
      {
        name: "description",
        content:
          "Book a guided demo of Agil Smart Station or talk to our team about rolling out smart flow management across your fuel stations.",
      },
      { property: "og:title", content: "Contact — Agil Smart Station" },
      {
        property: "og:description",
        content: "Book a demo or reach the Agil Smart Station team.",
      },
    ],
  }),
  component: Contact,
});

const channels = [
  { icon: Mail, label: "Email", value: "hello@agilsmartstation.tn" },
  { icon: Phone, label: "Phone", value: "+216 71 000 000" },
  { icon: MapPin, label: "HQ", value: "Tunis, Tunisia" },
];

function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <SiteShell>
      <section className="bg-hero">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
          <span className="text-sm font-semibold uppercase tracking-widest text-accent">
            Let's talk
          </span>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold text-primary-foreground sm:text-5xl">
            Book a demo for your stations
          </h1>
          <p className="mt-5 max-w-xl text-lg text-primary-foreground/75">
            Tell us about your network and we'll set up a tailored walkthrough.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            {channels.map((c) => (
              <div
                key={c.label}
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]"
              >
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent-gradient text-accent-foreground">
                  <c.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{c.label}</p>
                  <p className="font-medium text-foreground">{c.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-elegant)] sm:p-8">
            {sent ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <CheckCircle2 className="h-12 w-12 text-success" />
                <h2 className="mt-4 text-xl font-semibold text-foreground">Thanks — we're on it!</h2>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Our team will reach out within one business day to schedule your demo.
                </p>
                <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
                  Send another message
                </Button>
              </div>
            ) : (
              <form
                className="space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input id="name" required placeholder="Amine Ben Salah" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Your role</Label>
                    <Input id="role" placeholder="Station manager" />
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" required placeholder="you@company.tn" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stations">Number of stations</Label>
                    <Input id="stations" placeholder="e.g. 12" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    rows={4}
                    placeholder="What would you like to improve at your stations?"
                  />
                </div>
                <Button type="submit" variant="hero" size="lg" className="w-full">
                  Request my demo
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
