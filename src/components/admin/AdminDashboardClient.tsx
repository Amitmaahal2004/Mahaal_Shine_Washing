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
  XCircle,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { STATUS_MAP } from "@/lib/constants";
import { cn, formatCurrency, formatDateDisplay } from "@/lib/format";

interface DashboardPayload {
  kpis: {
    totalBookings: number;
    todaysBookings: number;
    pendingBookings: number;
    confirmedBookings: number;
    inProgressBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    totalCustomers: number;
    monthlyRevenue: number;
    totalRevenue: number;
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
  }>;
  recentNotifications: Array<{
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }>;
  today: string;
}

const PIE_COLORS: Record<string, string> = {
  PENDING: "#F59E0B",
  CONFIRMED: "#1677FF",
  VEHICLE_RECEIVED: "#06B6D4",
  WASHING_IN_PROGRESS: "#6366F1",
  COMPLETED: "#10B981",
  CANCELLED: "#F43F5E",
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
  const [markingRead, setMarkingRead] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
        if (active && res.ok) {
          const json = await res.json();
          setData(json);
        }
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
      <div className="flex h-64 items-center justify-center text-sm text-[#C5CBD3]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#1677FF]" />
        Loading studio analytics...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-[#2A303A] bg-[#15181E] p-8 text-center text-sm text-[#C5CBD3]">
        Unable to load dashboard analytics.
      </div>
    );
  }

  const { kpis } = data;
  const kpiCards = [
    { label: "Total Bookings", value: kpis.totalBookings, icon: CalendarCheck, tone: "text-[#1677FF]" },
    { label: "Today's Bookings", value: kpis.todaysBookings, icon: Clock, tone: "text-cyan-400" },
    { label: "Pending", value: kpis.pendingBookings, icon: Bell, tone: "text-amber-400" },
    { label: "Completed", value: kpis.completedBookings, icon: CheckCircle2, tone: "text-emerald-400" },
    { label: "Cancelled", value: kpis.cancelledBookings, icon: XCircle, tone: "text-rose-400" },
    { label: "Total Customers", value: kpis.totalCustomers, icon: Users, tone: "text-[#C5CBD3]" },
    {
      label: "Monthly Revenue",
      value: formatCurrency(kpis.monthlyRevenue, currencySymbol, currencyCode),
      icon: IndianRupee,
      tone: "text-emerald-400",
    },
    {
      label: "Lifetime Revenue",
      value: formatCurrency(kpis.totalRevenue, currencySymbol, currencyCode),
      icon: IndianRupee,
      tone: "text-[#1677FF]",
    },
  ];

  const totalVehicleCount = data.vehicleMix.reduce((s, v) => s + v.count, 0) || 1;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-[#1677FF] uppercase">
            Studio Operations Overview
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#8F98A6]">
            Live metrics for {formatDateDisplay(data.today)} &bull; {kpis.activeServicesCount} active services
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 rounded-lg border border-[#2A303A] bg-[#15181E] px-3.5 py-2 text-xs font-medium text-[#C5CBD3] hover:text-white"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Refresh
          </button>
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2C86FF]"
          >
            Manage Bookings
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#2A303A] bg-[#15181E] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#8F98A6]">{card.label}</span>
                <Icon className={cn("h-4 w-4", card.tone)} />
              </div>
              <div className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#2A303A] bg-[#15181E] p-6 lg:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                14-Day Booking Revenue
              </h2>
              <p className="text-xs text-[#8F98A6]">
                Excludes cancelled appointments
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trend}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1677FF" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#1677FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#2A303A" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" stroke="#8F98A6" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#8F98A6" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#101114",
                    borderColor: "#2A303A",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name={`Revenue (${currencySymbol})`}
                  stroke="#1677FF"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#2A303A] bg-[#15181E] p-6 lg:col-span-4">
          <h2 className="font-display text-lg font-semibold text-white">
            Status Breakdown
          </h2>
          <p className="text-xs text-[#8F98A6]">Distribution across all bookings</p>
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
                    <Cell key={s.status} fill={PIE_COLORS[s.status] ?? "#1677FF"} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#101114",
                    borderColor: "#2A303A",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {data.statusBreakdown.map((s) => (
              <div key={s.status} className="flex items-center justify-between gap-2 text-[#C5CBD3]">
                <span className="flex items-center gap-1.5 truncate">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[s.status] ?? "#1677FF" }}
                  />
                  <span className="truncate">{STATUS_MAP[s.status]?.label ?? s.status}</span>
                </span>
                <span className="font-semibold text-white">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services Revenue + Vehicle Mix */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#2A303A] bg-[#15181E] p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-white">
            Top Services by Revenue
          </h2>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topServices} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid stroke="#2A303A" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="#8F98A6" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#C5CBD3"
                  fontSize={11}
                  width={130}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#101114",
                    borderColor: "#2A303A",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="revenue" name={`Revenue (${currencySymbol})`} fill="#1677FF" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[#2A303A] bg-[#15181E] p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-white">
            Vehicle Class Mix
          </h2>
          <p className="text-xs text-[#8F98A6]">Share of studio volume by vehicle tier</p>
          <div className="mt-6 space-y-5">
            {data.vehicleMix.map((item) => {
              const pct = Math.round((item.count / totalVehicleCount) * 100);
              return (
                <div key={item.carType}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{item.carType}</span>
                    <span className="text-[#C5CBD3]">
                      {item.count} bookings ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C2027]">
                    <div
                      className="h-full rounded-full bg-[#1677FF]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Upcoming Appointments & Notifications */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-[#2A303A] bg-[#15181E] lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#2A303A] px-6 py-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Upcoming Appointments
            </h2>
            <Link
              href="/admin/bookings"
              className="text-xs font-medium text-[#1677FF] hover:text-[#2C86FF]"
            >
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#2A303A] bg-[#1C2027]/50 text-[#8F98A6] uppercase tracking-wider">
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-4 py-3">Vehicle &amp; Service</th>
                  <th className="px-4 py-3">Slot</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A303A]">
                {data.upcomingAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-[#8F98A6]">
                      No upcoming open appointments.
                    </td>
                  </tr>
                ) : (
                  data.upcomingAppointments.map((b) => {
                    const meta = STATUS_MAP[b.status];
                    return (
                      <tr key={b.id} className="hover:bg-[#1C2027]/35">
                        <td className="px-5 py-3.5">
                          <div className="font-mono font-semibold text-white">
                            {b.bookingCode}
                          </div>
                          <div className="text-[#8F98A6]">{b.customerName}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-white">
                            {b.carBrand} {b.carModel}
                          </div>
                          <div className="text-[#8F98A6]">{b.serviceName}</div>
                        </td>
                        <td className="px-4 py-3.5 text-[#C5CBD3]">
                          <div>{formatDateDisplay(b.bookingDate)}</div>
                          <div className="text-[#8F98A6]">{b.timeSlotLabel}</div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span
                            className={cn(
                              "inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold",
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

        <div className="flex flex-col rounded-xl border border-[#2A303A] bg-[#15181E] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#2A303A] px-6 py-4">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-semibold text-white">
                Notifications
              </h2>
              {kpis.unreadNotifications > 0 && (
                <span className="rounded-full bg-[#1677FF] px-2 py-0.5 text-[10px] font-bold text-white">
                  {kpis.unreadNotifications} new
                </span>
              )}
            </div>
            {kpis.unreadNotifications > 0 && (
              <button
                type="button"
                disabled={markingRead}
                onClick={markAllRead}
                className="text-xs font-medium text-[#1677FF] hover:text-[#2C86FF]"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="divide-y divide-[#2A303A] max-h-[380px] overflow-y-auto">
            {data.recentNotifications.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-[#8F98A6]">
                All caught up — no notifications yet.
              </div>
            ) : (
              data.recentNotifications.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "px-6 py-4 text-xs",
                    !n.isRead && "bg-[#1677FF]/6 border-l-2 border-[#1677FF]"
                  )}
                >
                  <div className="font-semibold text-white">{n.title}</div>
                  <p className="mt-1 leading-relaxed text-[#C5CBD3]">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
