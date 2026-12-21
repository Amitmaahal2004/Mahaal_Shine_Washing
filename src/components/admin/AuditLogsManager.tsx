"use client";

import { useCallback, useEffect, useState } from "react";
import { History, Search, Loader2, Shield } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface LogRow {
  id: string;
  userEmail: string | null;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: string;
  ipAddress: string | null;
  createdAt: string;
}

export function AuditLogsManager() {
  const toast = useToast();
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      const res = await fetch(`/api/admin/audit-logs?${qs.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Access denied", data.error ?? "Unable to load audit logs.");
        return;
      }
      setLogs(data.logs ?? []);
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void load();
    }, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            Immutable Security Trail
          </div>
          <h1 className="mt-1 flex items-center gap-2.5 font-display text-3xl font-bold text-fg-primary">
            <History className="h-7 w-7 text-heritage-bright" />
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Read-only record of logins, booking changes, permission edits, staff updates, CMS publishes, and financial actions.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-heritage-border bg-heritage-soft px-3 py-1.5 text-xs font-semibold text-heritage-bright">
          <Shield className="h-3.5 w-3.5" />
          Append-Only (Tamper Protected)
        </span>
      </div>

      <div className="relative rounded-xl border border-hairline bg-surface p-4">
        <Search className="absolute top-1/2 left-7 h-4 w-4 -translate-y-1/2 text-fg-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search user email, role, action, or record ID..."
          className="w-full rounded-lg border border-hairline bg-surface-input py-2.5 pr-4 pl-10 text-sm text-fg-primary"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-hairline bg-surface surface-shadow">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-surface-elevated/80 tracking-wider text-fg-secondary uppercase">
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5">Actor</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Record</th>
                <th className="px-5 py-3.5">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" />
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-fg-muted">
                    No audit log entries match your filter.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-hover/40">
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-[11px] text-fg-secondary">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-fg-primary">{log.userEmail ?? "System"}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-surface-elevated px-2 py-0.5 text-[10px] font-semibold text-fg-secondary uppercase">
                        {log.userRole}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] font-semibold text-accent-text">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 text-fg-muted">
                      {log.entityType}
                      {log.entityId ? ` #${log.entityId.slice(-8)}` : ""}
                    </td>
                    <td className="px-5 py-3 font-mono text-[11px] text-fg-muted">
                      {log.ipAddress ?? "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
