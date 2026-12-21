"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarRange,
  Users,
  UserCog,
  ShieldCheck,
  Sparkles,
  Clock,
  Images,
  MessageSquareQuote,
  Globe,
  FileText,
  BarChart3,
  Bell,
  History,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { KulluBand } from "@/components/PahadiAccents";
import { cn } from "@/lib/format";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  permission?: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, permission: "dashboard.view" },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarRange, permission: "bookings.view" },
  { href: "/admin/customers", label: "Customers", icon: Users, permission: "customers.view" },
  { href: "/admin/staff", label: "Staff", icon: UserCog, permission: "staff.view" },
  { href: "/admin/roles", label: "Roles & Permissions", icon: ShieldCheck, permission: "staff.manage" },
  { href: "/admin/cms", label: "Website CMS", icon: Globe, permission: "website_content.view" },
  { href: "/admin/services", label: "Services & Pricing", icon: Sparkles, permission: "services.view" },
  { href: "/admin/slots", label: "Time Slots", icon: Clock, permission: "bookings.manage" },
  { href: "/admin/gallery", label: "Gallery", icon: Images, permission: "gallery.view" },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote, permission: "testimonials.view" },
  { href: "/admin/invoices", label: "Invoices & Payments", icon: FileText, permission: "invoices.view" },
  { href: "/admin/reports", label: "Reports & Analytics", icon: BarChart3, permission: "reports.view" },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: History, permission: "settings.view" },
  { href: "/admin/settings", label: "Settings", icon: Settings, permission: "settings.view" },
];

export function AdminShell({
  adminName,
  adminEmail,
  roleLabel = "Admin",
  permissions = [],
  isSuperAdmin = false,
  children,
}: {
  adminName: string;
  adminEmail: string;
  roleLabel?: string;
  permissions?: string[];
  isSuperAdmin?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.permission || isSuperAdmin || permissions.includes(item.permission)
  );

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <KulluBand height={8} idSuffix="admin" className="shrink-0" />
      <div className="flex h-20 items-center justify-between border-b border-hairline px-5">
        <BrandLogo href="/admin" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg border border-hairline p-1.5 text-fg-secondary hover:text-fg-primary lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                active
                  ? "btn-pahadi"
                  : "text-fg-secondary hover:bg-surface-hover hover:text-fg-primary"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-hairline p-4">
        <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface-elevated px-3 py-2">
          <span className="text-xs font-medium text-fg-secondary">Theme</span>
          <ThemeToggle showLabel className="h-8 px-2.5" />
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-xs font-medium text-fg-secondary transition-colors hover:border-hairline-strong hover:text-fg-primary"
        >
          <span>View Live Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-fg-primary">{adminName}</div>
            <div className="truncate text-[10px] font-semibold text-accent-text uppercase">
              {roleLabel}
            </div>
            <div className="truncate text-[11px] text-fg-muted">{adminEmail}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="rounded-lg border border-hairline p-2 text-fg-secondary transition-colors hover:border-danger-border hover:text-danger-fg"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg-primary text-fg-primary lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-hairline bg-surface lg:sticky lg:top-0 lg:block lg:h-screen">
        {navContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-overlay-backdrop"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] border-r border-hairline bg-surface elevated-shadow">
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-hairline bg-[var(--header-bg)] px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface text-fg-primary"
            aria-label="Open admin menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="truncate font-display text-sm font-semibold text-fg-primary">
            Mahaal Admin
          </span>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <Link href="/" className="text-xs font-medium text-accent-text hover:text-accent-hover">
              Site
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[var(--container-max)] flex-1 p-4 sm:p-6 md:p-8 lg:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
