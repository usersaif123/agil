import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import logoPng from "@/assets/logo.png";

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
  const iconSize = size === "lg" ? "h-12 w-12" : "h-9 w-9";

  return (
    <Link to="/" className={cn("group inline-flex items-center gap-3", className)}>
      <img
        src={logoPng}
        alt="AGIL SMART"
        className={cn(
          iconSize,
          "shrink-0 rounded-full transition-transform group-hover:scale-105",
        )}
      />
      {showWordmark && (
        <div className="flex items-center font-display text-xl font-extrabold tracking-tight">
          <span className="text-foreground">AGIL</span>
          <span className="text-[#FEF102] ml-1">SMART</span>
        </div>
      )}
    </Link>
  );
}

