"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/format";

interface NotifRow {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function StaffNotificationsPage() {
  const [items, setItems] = useState<NotifRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/staff/notifications", { cache: "no-store" });
      const data = await res.json();
      setItems(data.notifications ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const markRead = async () => {
    await fetch("/api/staff/notifications", { method: "PATCH" });
    await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-fg-primary">Job Alerts &amp; Announcements</h1>
        <button type="button" onClick={markRead} className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-semibold text-fg-primary">
          <CheckCheck className="h-3.5 w-3.5" />
          Mark Read
        </button>
      </div>
      <div className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-surface surface-shadow">
        {loading ? (
          <div className="py-12 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" /></div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-sm text-fg-muted">No alerts yet.</div>
        ) : (
          items.map((n) => (
            <div key={n.id} className={cn("p-5", !n.isRead && "border-l-4 border-heritage-bright bg-heritage-soft")}>
              <div className="flex items-center gap-2 font-semibold text-sm text-fg-primary">
                <Bell className="h-4 w-4 text-heritage-bright" />
                {n.title}
              </div>
              <p className="mt-1 text-xs text-fg-secondary">{n.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
