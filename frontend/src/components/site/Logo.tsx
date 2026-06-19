import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import agilLogo from "@/assets/agil-logo.svg";

export function Logo({
  className,
  showWordmark = true,
  size = "default",
}: {
  className?: string;
  showWordmark?: boolean;
  /** @deprecated use showWordmark — kept for compatibility */
  variant?: "default" | "light";
  size?: "default" | "lg";
}) {
  const iconSize = size === "lg" ? "h-14 w-14" : "h-10 w-10";

  return (
    <Link to="/" className={cn("group inline-flex items-center gap-2.5", className)}>
      <img
        src={agilLogo}
        alt="AGIL"
        className={cn(
          iconSize,
          "shrink-0 motion-safe:transition-transform motion-safe:group-hover:scale-105",
        )}
      />
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-xl font-extrabold tracking-tight text-foreground">
            AGIL
          </span>
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.25em] text-muted-foreground">
            Smart Station
          </span>
        </div>
      )}
    </Link>
  );
}
