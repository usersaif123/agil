import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X, LogOut } from "lucide-react";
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

const linkClass = "nav-link motion-safe:transition-colors";
const activeClass = "nav-link nav-link-active bg-secondary/60 text-foreground";

export function Header() {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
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
    setProfileOpen(false);
    navigate({ to: "/" });
  };

  const switchRole = (role: 'client' | 'supplier' | 'manager') => {
    // Role switching disabled - users keep their assigned role
    // if (user) {
    //   useAuthStore.setState({ user: { ...user, role } });
    //   if (role === 'supplier') {
    //     navigate({ to: '/supplier/deliveries' });
    //   } else {
    //     navigate({ to: '/dashboard' });
    //   }
    // }
  };

  // Initials for avatar
  const initials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "US"
    : "";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo />

        {/* Center: Role Indicator if Authenticated, else Standard Nav */}
        {isAuthenticated ? (
          <div className="hidden md:flex items-center gap-2">
            <div className="px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide bg-[#221E26] border border-border/50 text-[#FEF102] text-[#241E20]">
              {user.role === 'manager' && 'Manager View'}
              {user.role === 'supplier' && 'Supplier View'}
              {user.role === 'client' && 'Client View'}
              {user.role === 'superadmin' && 'Admin View'}
            </div>
          </div>
        ) : (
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
          </nav>
        )}

        {/* Right side: User Profile / Live Status or Sign In */}
        <div className="hidden items-center gap-4 md:flex">
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              {/* SYSTEM LIVE status */}
              <div className="flex items-center gap-2 bg-[#1B2A22] border border-[#234E35] rounded-full px-3 py-1.5 text-[10px] font-bold text-[#4ADE80] uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                System Live
              </div>

              {/* Avatar circle */}
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#241E20] border border-border text-xs font-bold text-foreground hover:border-primary transition-all shadow-md cursor-pointer"
                  title={`${user.firstName} ${user.lastName}`}
                  aria-label="User profile menu"
                >
                  {initials}
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-11 bg-[#221E26] border border-border p-3 rounded shadow-lg text-xs min-w-[140px] z-50 animate-in fade-in duration-150">
                    <p className="font-semibold text-foreground truncate px-1 py-0.5">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide truncate px-1 pb-1 border-b border-border/50 mb-1">
                      {user.role}
                    </p>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-1.5 text-left text-xs text-destructive hover:bg-destructive/10 p-1.5 rounded mt-1 transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/auth/login">Sign in</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/auth/register">Sign up</Link>
              </Button>
              <Button variant="hero" size="sm" asChild>
                <Link to="/contact">Book a demo</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          className="grid h-10 w-10 place-items-center rounded-sm text-foreground md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation menu */}
      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4">
            {isAuthenticated ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-1 bg-[#221E26] rounded-lg p-1 border border-border/50">
                  <button
                    onClick={() => {
                      switchRole('manager');
                      setOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-2.5 rounded text-xs font-semibold tracking-wide transition-all",
                      user.role === 'manager'
                        ? "bg-[#FEF102] text-[#241E20]"
                        : "text-muted-foreground"
                    )}
                  >
                    Manager View
                  </button>
                  <button
                    onClick={() => {
                      switchRole('supplier');
                      setOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-2.5 rounded text-xs font-semibold tracking-wide transition-all",
                      user.role === 'supplier'
                        ? "bg-[#FEF102] text-[#241E20]"
                        : "text-muted-foreground"
                    )}
                  >
                    Supplier View
                  </button>
                  <button
                    onClick={() => {
                      switchRole('client');
                      setOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-2.5 rounded text-xs font-semibold tracking-wide transition-all",
                      user.role === 'client'
                        ? "bg-[#FEF102] text-[#241E20]"
                        : "text-muted-foreground"
                    )}
                  >
                    Client View
                  </button>
                </div>
                <div className="border-t border-border pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 bg-[#1B2A22] border border-[#234E35] rounded-full px-3 py-1 text-[10px] font-bold text-[#4ADE80] uppercase tracking-wider">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                    System Live
                  </div>
                  <span className="text-sm font-semibold">
                    {user.firstName} {user.lastName} ({user.role})
                  </span>
                </div>
                <Button variant="outline" className="w-full mt-2" onClick={handleLogout}>
                  Log out
                </Button>
              </div>
            ) : (
              <>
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
