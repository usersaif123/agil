import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

const columns = [
  {
    title: "Platform",
    links: [
      { label: "Smart booking", to: "/features" as const },
      { label: "Virtual queue", to: "/features" as const },
      { label: "Supplier deliveries", to: "/features" as const },
      { label: "Analytics", to: "/features" as const },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "How it works", to: "/how-it-works" as const },
      { label: "Live demo", to: "/dashboard" as const },
      { label: "Contact", to: "/contact" as const },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-[var(--bg-surface)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Smarter customer and supplier flow management for Agil fuel stations across Tunisia.
            Less waiting, fewer no-shows, better days.
          </p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold text-foreground">{col.title}</h4>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-muted-foreground sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} Agil Smart Station. All rights reserved.</p>
          <p>Made in Tunisia · Built for the road ahead.</p>
        </div>
      </div>
    </footer>
  );
}
