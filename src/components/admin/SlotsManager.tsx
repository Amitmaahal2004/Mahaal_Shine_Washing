"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, CalendarOff, Loader2, AlertCircle } from "lucide-react";
import { cn, formatDateDisplay } from "@/lib/format";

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
  const [slots, setSlots] = useState<SlotRow[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const deleteSlot = async (id: string) => {
    if (!confirm("Delete this time slot?")) return;
    const res = await fetch(`/api/admin/slots/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Could not delete slot.");
      return;
    }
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
        <div className="text-[11px] font-semibold tracking-[0.22em] text-[#1677FF] uppercase">
          Bay Capacity Control
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-white">
          Time Slots &amp; Holidays
        </h1>
        <p className="mt-1 text-sm text-[#8F98A6]">
          Control daily appointment slots, bay counts, and studio closure dates.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Slots Table */}
      <div className="rounded-xl border border-[#2A303A] bg-[#15181E] overflow-hidden">
        <div className="border-b border-[#2A303A] px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-white">
            Daily Time Slots
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#2A303A] bg-[#1C2027]/70 text-[#C5CBD3] uppercase tracking-wider">
                <th className="px-6 py-3">Display Label</th>
                <th className="px-4 py-3">24h Window</th>
                <th className="px-4 py-3">Bay Capacity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A303A]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#8F98A6]">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#1677FF]" />
                  </td>
                </tr>
              ) : (
                slots.map((slot) => (
                  <tr key={slot.id} className="hover:bg-[#1C2027]/35">
                    <td className="px-6 py-3.5 font-semibold text-white">{slot.label}</td>
                    <td className="px-4 py-3.5 font-mono text-[#C5CBD3]">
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
                        className="w-16 rounded border border-[#2A303A] bg-[#101114] px-2 py-1 text-center text-white"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => updateSlot(slot.id, { isActive: !slot.isActive })}
                        className={cn(
                          "rounded-full border px-3 py-1 text-[10px] font-semibold",
                          slot.isActive
                            ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                            : "border-[#2A303A] bg-[#1C2027] text-[#8F98A6]"
                        )}
                      >
                        {slot.isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteSlot(slot.id)}
                        className="rounded-lg border border-[#2A303A] p-1.5 text-[#8F98A6] hover:border-rose-500/50 hover:text-rose-300"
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
          className="grid grid-cols-1 gap-3 border-t border-[#2A303A] bg-[#101114]/60 p-5 sm:grid-cols-5 sm:items-end"
        >
          <div>
            <label className="mb-1 block text-[11px] text-[#8F98A6]">Label</label>
            <input
              required
              placeholder="08:00 AM"
              value={newSlot.label}
              onChange={(e) => setNewSlot({ ...newSlot, label: e.target.value })}
              className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#8F98A6]">Start (HH:MM)</label>
            <input
              required
              value={newSlot.startTime}
              onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
              className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#8F98A6]">End (HH:MM)</label>
            <input
              required
              value={newSlot.endTime}
              onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
              className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#8F98A6]">Bays</label>
            <input
              type="number"
              min={1}
              max={20}
              required
              value={newSlot.capacity}
              onChange={(e) => setNewSlot({ ...newSlot, capacity: Number(e.target.value) })}
              className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1677FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2C86FF]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Slot
          </button>
        </form>
      </div>

      {/* Blocked Dates */}
      <div className="rounded-xl border border-[#2A303A] bg-[#15181E] p-6">
        <div className="flex items-center gap-2">
          <CalendarOff className="h-5 w-5 text-amber-400" />
          <h2 className="font-display text-lg font-semibold text-white">
            Blocked Dates &amp; Studio Holidays
          </h2>
        </div>

        <form onSubmit={addBlocked} className="mt-5 flex flex-wrap gap-3">
          <input
            type="date"
            required
            value={newBlock.date}
            onChange={(e) => setNewBlock({ ...newBlock, date: e.target.value })}
            className="rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2 text-sm text-white"
          />
          <input
            required
            placeholder="Reason (e.g., Public Holiday)"
            value={newBlock.reason}
            onChange={(e) => setNewBlock({ ...newBlock, reason: e.target.value })}
            className="flex-1 min-w-[200px] rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500"
          >
            Block Date
          </button>
        </form>

        <div className="mt-5 space-y-2">
          {blockedDates.length === 0 ? (
            <p className="text-xs text-[#8F98A6]">No blocked dates configured.</p>
          ) : (
            blockedDates.map((bd) => (
              <div
                key={bd.id}
                className="flex items-center justify-between rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-white">
                    {formatDateDisplay(bd.date)}
                  </span>
                  <span className="ml-2 text-[#8F98A6]">&bull; {bd.reason}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeBlocked(bd.id)}
                  className="text-rose-400 hover:text-rose-300"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
