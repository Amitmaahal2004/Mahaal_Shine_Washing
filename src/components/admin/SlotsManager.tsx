"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, CalendarOff, Loader2, AlertCircle } from "lucide-react";
import { cn, formatDateDisplay } from "@/lib/format";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useToast } from "@/components/ui/ToastProvider";

interface SlotRow {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  capacity: number;
  isActive: boolean;
  sortOrder: number;
}

interface BlockedRow {
  id: string;
  date: string;
  reason: string;
}

export function SlotsManager() {
  const toast = useToast();
  const [slots, setSlots] = useState<SlotRow[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteSlotId, setDeleteSlotId] = useState<string | null>(null);

  const [newSlot, setNewSlot] = useState({
    label: "",
    startTime: "08:00",
    endTime: "09:30",
    capacity: 2,
  });
  const [newBlock, setNewBlock] = useState({ date: "", reason: "Studio Maintenance" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/slots", { cache: "no-store" });
      const data = await res.json();
      setSlots(data.slots ?? []);
      setBlockedDates(data.blockedDates ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/slots", { cache: "no-store" });
        const data = await res.json();
        if (active) {
          setSlots(data.slots ?? []);
          setBlockedDates(data.blockedDates ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const addSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newSlot, sortOrder: slots.length + 1, isActive: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to create slot.");
      return;
    }
    setNewSlot({ label: "", startTime: "08:00", endTime: "09:30", capacity: 2 });
    await load();
  };

  const updateSlot = async (id: string, patch: Partial<SlotRow>) => {
    setError(null);
    const res = await fetch(`/api/admin/slots/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) await load();
    else setError("Could not update slot.");
  };

  const deleteSlot = (id: string) => {
    setDeleteSlotId(id);
  };

  const confirmDeleteSlot = async () => {
    if (!deleteSlotId) return;
    const res = await fetch(`/api/admin/slots/${deleteSlotId}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data.error ?? "Could not delete slot.";
      setError(msg);
      toast.error("Delete failed", msg);
      setDeleteSlotId(null);
      return;
    }
    toast.success("Time slot removed");
    setDeleteSlotId(null);
    await load();
  };

  const addBlocked = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlock.date) return;
    setError(null);
    const res = await fetch("/api/admin/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBlock),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not block date.");
      return;
    }
    setNewBlock({ date: "", reason: "Studio Maintenance" });
    await load();
  };

  const removeBlocked = async (id: string) => {
    const res = await fetch(`/api/admin/blocked-dates/${id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
          Bay Capacity Control
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
          Time Slots &amp; Holidays
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          Control daily appointment slots, bay counts, and studio closure dates.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger-fg">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Slots Table */}
      <div className="overflow-hidden rounded-xl border border-hairline bg-surface surface-shadow">
        <div className="border-b border-hairline px-5 py-4 sm:px-6">
          <h2 className="font-display text-lg font-semibold text-fg-primary">
            Daily Time Slots
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-surface-elevated/80 tracking-wider text-fg-secondary uppercase">
                <th className="px-6 py-3">Display Label</th>
                <th className="px-4 py-3">24h Window</th>
                <th className="px-4 py-3">Bay Capacity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-fg-muted">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" />
                  </td>
                </tr>
              ) : (
                slots.map((slot) => (
                  <tr key={slot.id} className="hover:bg-surface-hover/40">
                    <td className="px-6 py-3.5 font-semibold text-fg-primary">{slot.label}</td>
                    <td className="px-4 py-3.5 font-mono text-fg-secondary">
                      {slot.startTime} – {slot.endTime}
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={slot.capacity}
                        onChange={(e) =>
                          updateSlot(slot.id, { capacity: Number(e.target.value) })
                        }
                        className="w-16 rounded border border-hairline bg-surface-input px-2 py-1 text-center text-fg-primary"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => updateSlot(slot.id, { isActive: !slot.isActive })}
                        className={cn(
                          "rounded-full border px-3 py-1 text-[10px] font-semibold",
                          slot.isActive
                            ? "border-success-border bg-success-soft text-success-fg"
                            : "border-hairline bg-surface-elevated text-fg-muted"
                        )}
                      >
                        {slot.isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteSlot(slot.id)}
                        className="rounded-lg border border-hairline p-1.5 text-fg-muted hover:border-danger-border hover:text-danger-fg"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={addSlot}
          className="grid grid-cols-1 gap-3 border-t border-hairline bg-surface-input/70 p-5 sm:grid-cols-2 md:grid-cols-5 md:items-end"
        >
          <div>
            <label className="mb-1 block text-[11px] text-fg-muted">Label</label>
            <input
              required
              placeholder="08:00 AM"
              value={newSlot.label}
              onChange={(e) => setNewSlot({ ...newSlot, label: e.target.value })}
              className="w-full rounded-lg border border-hairline bg-surface-input px-3 py-2 text-xs text-fg-primary"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-fg-muted">Start (HH:MM)</label>
            <input
              required
              value={newSlot.startTime}
              onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
              className="w-full rounded-lg border border-hairline bg-surface-input px-3 py-2 text-xs text-fg-primary"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-fg-muted">End (HH:MM)</label>
            <input
              required
              value={newSlot.endTime}
              onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
              className="w-full rounded-lg border border-hairline bg-surface-input px-3 py-2 text-xs text-fg-primary"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-fg-muted">Bays</label>
            <input
              type="number"
              min={1}
              max={20}
              required
              value={newSlot.capacity}
              onChange={(e) => setNewSlot({ ...newSlot, capacity: Number(e.target.value) })}
              className="w-full rounded-lg border border-hairline bg-surface-input px-3 py-2 text-xs text-fg-primary"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover sm:col-span-2 md:col-span-1"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Slot
          </button>
        </form>
      </div>

      {/* Blocked Dates */}
      <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow sm:p-6">
        <div className="flex items-center gap-2">
          <CalendarOff className="h-5 w-5 text-warning-fg" />
          <h2 className="font-display text-lg font-semibold text-fg-primary">
            Blocked Dates &amp; Studio Holidays
          </h2>
        </div>

        <form onSubmit={addBlocked} className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <input
            type="date"
            required
            value={newBlock.date}
            onChange={(e) => setNewBlock({ ...newBlock, date: e.target.value })}
            className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2 text-sm text-fg-primary"
          />
          <input
            required
            placeholder="Reason (e.g., Public Holiday)"
            value={newBlock.reason}
            onChange={(e) => setNewBlock({ ...newBlock, reason: e.target.value })}
            className="min-w-[200px] flex-1 rounded-lg border border-hairline bg-surface-input px-3.5 py-2 text-sm text-fg-primary"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-warning px-4 py-2 text-xs font-semibold text-on-warning hover:bg-warning-hover"
          >
            Block Date
          </button>
        </form>

        <div className="mt-5 space-y-2">
          {blockedDates.length === 0 ? (
            <p className="text-xs text-fg-muted">No blocked dates configured.</p>
          ) : (
            blockedDates.map((bd) => (
              <div
                key={bd.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-hairline bg-surface-input px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-fg-primary">
                    {formatDateDisplay(bd.date)}
                  </span>
                  <span className="ml-2 text-fg-muted">&bull; {bd.reason}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeBlocked(bd.id)}
                  className="font-medium text-danger-fg hover:underline"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      <ConfirmModal
        open={Boolean(deleteSlotId)}
        title="Delete Time Slot?"
        message="Remove this daily appointment slot? Slots linked to existing bookings cannot be deleted."
        confirmLabel="Delete Slot"
        onConfirm={confirmDeleteSlot}
        onCancel={() => setDeleteSlotId(null)}
      />
    </div>
  );
}
