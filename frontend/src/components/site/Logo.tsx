import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  variant = "default",
}: {
  className?: string;
  variant?: "default" | "light";
}) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-2.5", className)}>
      <div className="relative flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded bg-[#FFD100] p-1 shadow-sm transition-transform group-hover:scale-105">
          {/* Using a horse-like icon or just text if image is not available */}
          <span className="text-xl font-bold text-black">A</span>
        </div>
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display text-xl font-extrabold tracking-tighter",
              variant === "light" ? "text-primary-foreground" : "text-[#1A1A1A]",
            )}
          >
            Agil<span className="text-[#E30613]">Smart</span>
          </span>
          <span
            className={cn(
              "text-[0.6rem] font-black uppercase tracking-[0.3em]",
              variant === "light" ? "text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            Station
          </span>
        </div>
      </div>
    </Link>
  );
}
