"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, Send, CheckCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/format";
import { useToast } from "@/components/ui/ToastProvider";

interface NotifRow {
  id: string;
  title: string;
  message: string;
  type: string;
  targetRole: string | null;
  isRead: boolean;
  createdAt: string;
}

export function NotificationsManager() {
  const toast = useToast();
  const [items, setItems] = useState<NotifRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ targetRole: "ALL", title: "", message: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/notifications", { cache: "no-store" });
      const data = await res.json();
      setItems(data.notifications ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  const markAllRead = async () => {
    await fetch("/api/admin/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: "{}" });
    toast.success("All notifications marked read");
    await load();
  };

  const sendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, channel: "IN_APP" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Failed", data.error ?? "Permission denied.");
        return;
      }
      toast.success("Announcement published");
      setForm({ targetRole: "ALL", title: "", message: "" });
      await load();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
              Studio Alerts
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
              Notifications
            </h1>
          </div>
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-semibold text-fg-primary hover:border-accent"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark All Read
          </button>
        </div>

        <div className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-surface surface-shadow">
          {loading ? (
            <div className="py-12 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" /></div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center text-sm text-fg-muted">No notifications yet.</div>
          ) : (
            items.map((n) => (
              <div key={n.id} className={cn("p-5", !n.isRead && "border-l-4 border-accent bg-accent-soft")}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-accent-text" />
                    <span className="font-semibold text-sm text-fg-primary">{n.title}</span>
                  </div>
                  <span className="rounded bg-surface-elevated px-2 py-0.5 text-[10px] font-mono text-fg-muted uppercase">
                    {n.type}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-fg-secondary">{n.message}</p>
                <div className="mt-2 text-[11px] text-fg-muted">
                  {new Date(n.createdAt).toLocaleString("en-IN")}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <form
        onSubmit={sendAnnouncement}
        className="h-fit space-y-4 rounded-2xl border border-hairline bg-surface p-6 surface-shadow lg:col-span-5"
      >
        <h2 className="font-display text-lg font-bold text-fg-primary">Broadcast Announcement</h2>
        <p className="text-xs text-fg-muted">Send an in-dashboard notice to staff, customers, or everyone.</p>
        <div>
          <label className="mb-1 block text-xs text-fg-secondary">Target Audience</label>
          <select value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
            <option value="ALL">All Users</option>
            <option value="STAFF">All Staff</option>
            <option value="CUSTOMER">All Customers</option>
            <option value="ADMIN">Admins Only</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-fg-secondary">Title *</label>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., Holiday Studio Timing Update" className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
        </div>
        <div>
          <label className="mb-1 block text-xs text-fg-secondary">Message *</label>
          <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
        </div>
        <button type="submit" disabled={sending} className="btn-pahadi inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold">
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          Send Announcement
        </button>
      </form>
    </div>
  );
}
