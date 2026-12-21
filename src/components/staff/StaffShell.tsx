"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClipboardList, Bell, User, LogOut } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { KulluBand } from "@/components/PahadiAccents";
import { cn } from "@/lib/format";

const STAFF_NAV = [
  { href: "/staff", label: "Jobs", icon: ClipboardList },
  { href: "/staff/notifications", label: "Alerts", icon: Bell },
  { href: "/staff/profile", label: "Profile", icon: User },
];

export function StaffShell({
  userName,
  roleLabel,
  children,
}: {
  userName: string;
  roleLabel: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-bg-primary pb-20 text-fg-primary sm:pb-8">
      <header className="sticky top-0 z-30 border-b border-hairline bg-[var(--header-bg)] backdrop-blur-md">
        <KulluBand height={6} idSuffix="staff" />
        <div className="site-container flex h-16 items-center justify-between gap-3">
          <BrandLogo href="/staff" />

          <nav className="hidden items-center gap-2 sm:flex">
            {STAFF_NAV.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/staff" ? pathname === "/staff" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                    active ? "btn-pahadi" : "text-fg-secondary hover:bg-surface-hover hover:text-fg-primary"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden text-right md:block">
              <div className="text-xs font-semibold text-fg-primary">{userName}</div>
              <div className="text-[10px] font-semibold text-heritage-bright uppercase">{roleLabel}</div>
            </div>
            <ThemeToggle compact />
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-surface text-fg-secondary hover:border-danger-border hover:text-danger-fg"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="site-container py-6 sm:py-8">{children}</main>

      {/* Mobile bottom tab bar */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 grid grid-cols-3 border-t border-hairline bg-[var(--header-bg)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden">
        {STAFF_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/staff" ? pathname === "/staff" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-3 text-[11px] font-semibold",
                active ? "text-accent-text" : "text-fg-muted"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
