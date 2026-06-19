import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/services/api";
import { cn } from "@/lib/utils";

const nav = [
  { label: "Platform", to: "/features" as const },
  { label: "How it works", to: "/how-it-works" as const },
  { label: "Live demo", to: "/dashboard" as const },
  { label: "Contact", to: "/contact" as const },
];

const linkClass =
  "nav-link motion-safe:transition-colors";
const activeClass = "nav-link nav-link-active bg-secondary/60 text-foreground";

export function Header() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isAuthenticated = !!user;

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Clear local session even if the server call fails
    }
    logout();
    setOpen(false);
    navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-0.5 md:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={linkClass}
              activeProps={{ className: activeClass }}
            >
              {item.label}
            </Link>
          ))}
          {user?.role === "superadmin" && (
            <Link
              to="/admin/analytics"
              className={linkClass}
              activeProps={{ className: activeClass }}
            >
              Analytics
            </Link>
          )}
          {user?.role === "supplier" && (
            <Link
              to="/supplier/deliveries"
              className={linkClass}
              activeProps={{ className: activeClass }}
            >
              Deliveries
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to={user.role === "superadmin" ? "/admin/analytics" : "/dashboard"}
                className="rounded-sm px-3 py-2 text-sm font-medium text-foreground"
              >
                {user.firstName} {user.lastName}
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/auth/login">Sign in</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/auth/register">Sign up</Link>
              </Button>
              <Button variant="hero" size="sm" asChild>
                <Link to="/contact">Book a demo</Link>
              </Button>
            </>
          )}
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-sm text-foreground md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={cn(linkClass, "py-2.5")}
                activeProps={{ className: cn(activeClass, "py-2.5") }}
              >
                {item.label}
              </Link>
            ))}
            {user?.role === "superadmin" && (
              <Link
                to="/admin/analytics"
                onClick={() => setOpen(false)}
                className={cn(linkClass, "py-2.5")}
                activeProps={{ className: cn(activeClass, "py-2.5") }}
              >
                Analytics
              </Link>
            )}
            {user?.role === "supplier" && (
              <Link
                to="/supplier/deliveries"
                onClick={() => setOpen(false)}
                className={cn(linkClass, "py-2.5")}
                activeProps={{ className: cn(activeClass, "py-2.5") }}
              >
                Deliveries
              </Link>
            )}
            {isAuthenticated ? (
              <>
                <Link
                  to={user.role === "superadmin" ? "/admin/analytics" : "/dashboard"}
                  onClick={() => setOpen(false)}
                  className="rounded-sm px-3 py-2.5 text-sm font-medium text-foreground"
                >
                  {user.firstName} {user.lastName}
                </Link>
                <Button variant="outline" className="mt-2" onClick={handleLogout}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" className="mt-2" asChild>
                  <Link to="/auth/login" onClick={() => setOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/auth/register" onClick={() => setOpen(false)}>
                    Sign up
                  </Link>
                </Button>
                <Button variant="hero" asChild>
                  <Link to="/contact" onClick={() => setOpen(false)}>
                    Book a demo
                  </Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
