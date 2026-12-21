"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  Users,
  UserCog,
  XCircle,
  ArrowRight,
  RefreshCw,
  History,
} from "lucide-react";
import { STATUS_MAP } from "@/lib/constants";
import { cn, formatCurrency, formatDateDisplay } from "@/lib/format";

interface DashboardPayload {
  canViewFinancials: boolean;
  kpis: {
    totalBookings: number;
    todaysBookings: number;
    pendingBookings: number;
    confirmedBookings: number;
    inProgressBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    totalCustomers: number;
    totalStaff: number;
    dailyRevenue: number | null;
    monthlyRevenue: number | null;
    totalRevenue: number | null;
    completedServiceRevenue?: number | null;
    pipelineValue?: number | null;
    activeServicesCount: number;
    unreadNotifications: number;
  };
  trend: Array<{ date: string; label: string; bookings: number; revenue: number }>;
  statusBreakdown: Array<{ status: string; count: number }>;
  vehicleMix: Array<{ carType: string; count: number }>;
  topServices: Array<{ name: string; count: number; revenue: number }>;
  upcomingAppointments: Array<{
    id: string;
    bookingCode: string;
    customerName: string;
    carBrand: string;
    carModel: string;
    serviceName: string;
    servicePrice: number;
    bookingDate: string;
    timeSlotLabel: string;
    status: string;
    assignedStaff?: string[];
  }>;
  recentNotifications: Array<{
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }>;
  recentActivities: Array<{
    id: string;
    userEmail: string | null;
    userRole: string;
    action: string;
    entityType: string;
    createdAt: string;
  }>;
  today: string;
}

const PIE_COLORS: Record<string, string> = {
  PENDING: "var(--chart-pie-pending)",
  CONFIRMED: "var(--chart-pie-confirmed)",
  VEHICLE_RECEIVED: "var(--chart-pie-received)",
  WASHING_IN_PROGRESS: "var(--chart-pie-progress)",
  COMPLETED: "var(--chart-pie-completed)",
  CANCELLED: "var(--chart-pie-cancelled)",
};

export function AdminDashboardClient({
  currencySymbol,
  currencyCode,
}: {
  currencySymbol: string;
  currencyCode: string;
}) {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [markingRead, setMarkingRead] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoadError(json.error ?? "Unable to load dashboard analytics.");
        return;
      }
      setData(json);
    } catch {
      setLoadError("Network error while loading dashboard metrics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        if (res.ok) {
          setData(json);
          setLoadError(null);
        } else {
          setLoadError(json.error ?? "Unable to load dashboard analytics.");
        }
      } catch {
        if (active) setLoadError("Network error while loading dashboard metrics.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const markAllRead = async () => {
    setMarkingRead(true);
    try {
      await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      await load();
    } finally {
      setMarkingRead(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded bg-surface-elevated" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl border border-hairline bg-surface" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-80 rounded-xl border border-hairline bg-surface lg:col-span-8" />
          <div className="h-80 rounded-xl border border-hairline bg-surface lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4 rounded-xl border border-hairline bg-surface p-8 text-center text-sm text-fg-secondary">
        <p>{loadError ?? "Unable to load dashboard analytics."}</p>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface-elevated px-4 py-2 text-xs font-semibold text-fg-primary hover:border-accent"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const { kpis, canViewFinancials } = data;
  const kpiCards = [
    { label: "Total Bookings", value: kpis.totalBookings, icon: CalendarCheck, tone: "text-accent-text" },
    { label: "Today's Bookings", value: kpis.todaysBookings, icon: Clock, tone: "text-info-fg" },
    { label: "Pending", value: kpis.pendingBookings, icon: Bell, tone: "text-warning-fg" },
    { label: "Confirmed", value: kpis.confirmedBookings, icon: CheckCircle2, tone: "text-heritage-bright" },
    { label: "In Progress", value: kpis.inProgressBookings, icon: Clock, tone: "text-progress-fg" },
    { label: "Completed", value: kpis.completedBookings, icon: CheckCircle2, tone: "text-success-fg" },
    { label: "Cancelled", value: kpis.cancelledBookings, icon: XCircle, tone: "text-danger-fg" },
    { label: "Total Customers", value: kpis.totalCustomers, icon: Users, tone: "text-fg-secondary" },
    { label: "Active Staff", value: kpis.totalStaff, icon: UserCog, tone: "text-progress-fg" },
    ...(canViewFinancials
      ? [
          {
            label: "Daily Collected",
            value: formatCurrency(kpis.dailyRevenue ?? 0, currencySymbol, currencyCode),
            icon: IndianRupee,
            tone: "text-brass",
          },
          {
            label: "Monthly Collected",
            value: formatCurrency(kpis.monthlyRevenue ?? 0, currencySymbol, currencyCode),
            icon: IndianRupee,
            tone: "text-success-fg",
          },
          {
            label: "Total Revenue",
            value: formatCurrency(kpis.totalRevenue ?? 0, currencySymbol, currencyCode),
            icon: IndianRupee,
            tone: "text-heritage-bright",
          },
        ]
      : []),
  ];

  const totalVehicleCount = data.vehicleMix.reduce((s, v) => s + v.count, 0) || 1;
  const tooltipStyle = {
    backgroundColor: "var(--chart-tooltip-bg)",
    borderColor: "var(--chart-tooltip-border)",
    color: "var(--chart-tooltip-fg)",
    borderRadius: "8px",
    fontSize: "12px",
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            Studio Operations Overview
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Live metrics for {formatDateDisplay(data.today)} &bull; {kpis.activeServicesCount} active services
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-fg-secondary transition-colors hover:border-hairline-strong hover:text-fg-primary"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Refresh
          </button>
          <Link
            href="/admin/bookings"
            className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Manage Bookings
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-4 xl:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-hairline bg-surface p-5 surface-shadow"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-fg-muted">{card.label}</span>
                <Icon className={cn("h-4 w-4 shrink-0", card.tone)} />
              </div>
              <div className="mt-3 font-display text-2xl font-bold text-fg-primary sm:text-3xl">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow sm:p-6 lg:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-fg-primary">
                {canViewFinancials ? "14-Day Collected Revenue" : "14-Day Booking Volume"}
              </h2>
              <p className="text-xs text-fg-muted">
                {canViewFinancials
                  ? `Completed payments only (Total: ${formatCurrency(kpis.totalRevenue ?? 0, currencySymbol, currencyCode)}) • Excludes cancelled & unpaid`
                  : "Excludes cancelled appointments"}
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trend}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-series-1)" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="var(--chart-series-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey={canViewFinancials ? "revenue" : "bookings"}
                  name={canViewFinancials ? `Revenue (${currencySymbol})` : "Bookings"}
                  stroke="var(--chart-series-1)"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow sm:p-6 lg:col-span-4">
          <h2 className="font-display text-lg font-semibold text-fg-primary">
            Status Breakdown
          </h2>
          <p className="text-xs text-fg-muted">Distribution across all bookings</p>
          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.statusBreakdown.map((s) => ({
                    name: STATUS_MAP[s.status]?.label ?? s.status,
                    value: s.count,
                    status: s.status,
                  }))}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {data.statusBreakdown.map((s) => (
                    <Cell key={s.status} fill={PIE_COLORS[s.status] ?? "var(--chart-series-1)"} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {data.statusBreakdown.map((s) => (
              <div key={s.status} className="flex items-center justify-between gap-2 text-fg-secondary">
                <span className="flex items-center gap-1.5 truncate">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[s.status] ?? "var(--chart-series-1)" }}
                  />
                  <span className="truncate">{STATUS_MAP[s.status]?.label ?? s.status}</span>
                </span>
                <span className="font-semibold text-fg-primary">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Services + Vehicle Mix */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow sm:p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-fg-primary">
            {canViewFinancials ? "Top Services (Completed Revenue)" : "Top Services by Bookings"}
          </h2>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topServices} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="var(--chart-axis-secondary)"
                  fontSize={11}
                  width={126}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey={canViewFinancials ? "revenue" : "count"}
                  name={canViewFinancials ? `Revenue (${currencySymbol})` : "Bookings"}
                  fill="var(--chart-series-1)"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow sm:p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-fg-primary">
            Vehicle Class Mix
          </h2>
          <p className="text-xs text-fg-muted">Share of studio volume by vehicle tier</p>
          <div className="mt-6 space-y-5">
            {data.vehicleMix.map((item) => {
              const pct = Math.round((item.count / totalVehicleCount) * 100);
              return (
                <div key={item.carType}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-fg-primary">{item.carType}</span>
                    <span className="text-fg-secondary">
                      {item.count} bookings ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-elevated">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Upcoming + Notifications + Recent Audit Activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-hairline bg-surface surface-shadow xl:col-span-6">
          <div className="flex items-center justify-between border-b border-hairline px-5 py-4 sm:px-6">
            <h2 className="font-display text-lg font-semibold text-fg-primary">
              Upcoming Appointments
            </h2>
            <Link
              href="/admin/bookings"
              className="text-xs font-medium text-accent-text hover:text-accent-hover"
            >
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] text-left text-xs">
              <thead>
                <tr className="border-b border-hairline bg-surface-elevated/70 tracking-wider text-fg-muted uppercase">
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-4 py-3">Vehicle &amp; Service</th>
                  <th className="px-4 py-3">Slot</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {data.upcomingAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-fg-muted">
                      No upcoming open appointments.
                    </td>
                  </tr>
                ) : (
                  data.upcomingAppointments.map((b) => {
                    const meta = STATUS_MAP[b.status];
                    return (
                      <tr key={b.id} className="hover:bg-surface-hover/40">
                        <td className="px-5 py-3.5">
                          <div className="font-mono font-semibold text-fg-primary">{b.bookingCode}</div>
                          <div className="text-fg-muted">{b.customerName}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-fg-primary">
                            {b.carBrand} {b.carModel}
                          </div>
                          <div className="text-fg-muted">{b.serviceName}</div>
                        </td>
                        <td className="px-4 py-3.5 text-fg-secondary">
                          <div>{formatDateDisplay(b.bookingDate)}</div>
                          <div className="text-fg-muted">{b.timeSlotLabel}</div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span
                            className={cn(
                              "inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold",
                              meta?.badgeClass
                            )}
                          >
                            {meta?.label ?? b.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-hairline bg-surface surface-shadow xl:col-span-3">
          <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-semibold text-fg-primary">
                Notifications
              </h2>
              {kpis.unreadNotifications > 0 && (
                <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-on-accent">
                  {kpis.unreadNotifications}
                </span>
              )}
            </div>
            {kpis.unreadNotifications > 0 && (
              <button
                type="button"
                disabled={markingRead}
                onClick={markAllRead}
                className="text-xs font-medium text-accent-text hover:text-accent-hover"
              >
                {markingRead ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Read all"}
              </button>
            )}
          </div>
          <div className="max-h-[340px] divide-y divide-hairline overflow-y-auto">
            {data.recentNotifications.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-fg-muted">All caught up.</div>
            ) : (
              data.recentNotifications.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "px-5 py-3.5 text-xs",
                    !n.isRead && "border-l-2 border-accent bg-accent-soft"
                  )}
                >
                  <div className="font-semibold text-fg-primary">{n.title}</div>
                  <p className="mt-1 leading-relaxed text-fg-secondary">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-hairline bg-surface surface-shadow xl:col-span-3">
          <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-heritage-bright" />
              <h2 className="font-display text-base font-semibold text-fg-primary">
                Recent Activity
              </h2>
            </div>
            <Link href="/admin/audit-logs" className="text-xs font-medium text-accent-text hover:underline">
              Logs
            </Link>
          </div>
          <div className="max-h-[340px] divide-y divide-hairline overflow-y-auto">
            {data.recentActivities.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-fg-muted">No recent activity yet.</div>
            ) : (
              data.recentActivities.map((act) => (
                <div key={act.id} className="px-5 py-3 text-xs">
                  <div className="font-mono text-[11px] font-semibold text-fg-primary">
                    {act.action.replaceAll("_", " ")}
                  </div>
                  <div className="mt-0.5 truncate text-fg-muted">
                    {act.userEmail || act.userRole} &bull; {act.entityType}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
