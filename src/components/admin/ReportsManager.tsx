"use client";

import { useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatCurrency } from "@/lib/format";
import { useToast } from "@/components/ui/ToastProvider";

interface ReportData {
  canViewFinancials: boolean;
  summary: {
    totalBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    totalCollected: number | null;
  };
  byService: Array<{ name: string; bookings: number; revenue: number | null }>;
  byVehicle: Array<{ carType: string; bookings: number; revenue: number | null }>;
  staffPerformance: Array<{
    id: string;
    name: string;
    employeeCode: string;
    title: string;
    assigned: number;
    inProgress: number;
    completed: number;
  }>;
}

export function ReportsManager({
  currencySymbol,
  currencyCode,
}: {
  currencySymbol: string;
  currencyCode: string;
}) {
  const toast = useToast();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/reports", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) {
          toast.error("Access error", json.error ?? "Unable to load reports.");
          return;
        }
        setData(json);
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  if (loading) {
    return (
      <div className="py-16 text-center">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-accent-text" />
      </div>
    );
  }
  if (!data) {
    return <div className="rounded-xl border border-hairline bg-surface p-8 text-center text-sm text-fg-muted">Unable to load reports.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            Business Intelligence
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
            Reports &amp; Analytics
          </h1>
        </div>
        <a
          href="/api/admin/reports?format=csv"
          className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV Report
        </a>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">Total Bookings</div>
          <div className="mt-2 font-display text-2xl font-bold text-fg-primary">{data.summary.totalBookings}</div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">Completed</div>
          <div className="mt-2 font-display text-2xl font-bold text-success-fg">{data.summary.completedBookings}</div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">Cancelled</div>
          <div className="mt-2 font-display text-2xl font-bold text-danger-fg">{data.summary.cancelledBookings}</div>
        </div>
        {data.canViewFinancials && (
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="text-xs text-fg-muted">Collected Payments</div>
            <div className="mt-2 font-display text-2xl font-bold text-brass">
              {formatCurrency(data.summary.totalCollected ?? 0, currencySymbol, currencyCode)}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-hairline bg-surface p-6">
          <h2 className="font-display text-lg font-bold text-fg-primary">Performance by Service</h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byService.slice(0, 8)} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="var(--chart-axis)" fontSize={11} />
                <YAxis type="category" dataKey="name" stroke="var(--chart-axis-secondary)" fontSize={11} width={130} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--chart-tooltip-bg)",
                    borderColor: "var(--chart-tooltip-border)",
                    color: "var(--chart-tooltip-fg)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey={data.canViewFinancials ? "revenue" : "bookings"}
                  fill="var(--chart-series-1)"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-hairline bg-surface">
          <div className="border-b border-hairline px-5 py-4">
            <h2 className="font-display text-lg font-bold text-fg-primary">Staff Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead>
                <tr className="border-b border-hairline bg-surface-elevated/70 uppercase text-fg-secondary">
                  <th className="px-5 py-3">Staff Member</th>
                  <th className="px-4 py-3 text-right">Assigned</th>
                  <th className="px-4 py-3 text-right">In Progress</th>
                  <th className="px-5 py-3 text-right">Completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {data.staffPerformance.map((st) => (
                  <tr key={st.id}>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-fg-primary">{st.name}</div>
                      <div className="text-fg-muted">{st.title} &bull; {st.employeeCode}</div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono">{st.assigned}</td>
                    <td className="px-4 py-3.5 text-right font-mono text-info-fg">{st.inProgress}</td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-success-fg">{st.completed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
