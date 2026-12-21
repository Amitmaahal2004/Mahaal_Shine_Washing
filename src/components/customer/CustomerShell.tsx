"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarCheck, FileText, Bell, User, LogOut, Plus } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { KulluBand } from "@/components/PahadiAccents";
import { cn } from "@/lib/format";

const CUST_NAV = [
  { href: "/dashboard", label: "Bookings", icon: CalendarCheck },
  { href: "/dashboard/invoices", label: "Invoices", icon: FileText },
  { href: "/dashboard/notifications", label: "Updates", icon: Bell },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export function CustomerShell({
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
    <div className="min-h-screen bg-bg-primary pb-20 text-fg-primary sm:pb-10">
      <header className="sticky top-0 z-30 border-b border-hairline bg-[var(--header-bg)] backdrop-blur-md">
        <KulluBand height={6} idSuffix="customer" />
        <div className="site-container flex h-16 items-center justify-between gap-3">
          <BrandLogo href="/" />

          <nav className="hidden items-center gap-1.5 md:flex">
            {CUST_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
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
            <Link
              href="/book"
              className="btn-pahadi hidden items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              Book Wash
            </Link>
            <div className="hidden text-right lg:block">
              <div className="text-xs font-semibold text-fg-primary">{userName}</div>
              <div className="text-[10px] font-semibold text-accent-text uppercase">{roleLabel}</div>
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

      <main className="site-container py-6 sm:py-10">{children}</main>

      <nav className="fixed right-0 bottom-0 left-0 z-30 grid grid-cols-4 border-t border-hairline bg-[var(--header-bg)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        {CUST_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold",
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
