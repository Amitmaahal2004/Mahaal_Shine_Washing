"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Download,
  Pencil,
  Trash2,
  X,
  Loader2,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import {
  BOOKING_STATUSES,
  CAR_TYPES,
  STATUS_MAP,
  type CarType,
} from "@/lib/constants";
import {
  buildWhatsAppBookingUrl,
  cn,
  formatCurrency,
  formatDateDisplay,
} from "@/lib/format";

interface BookingRow {
  id: string;
  bookingCode: string;
  customerName: string;
  mobile: string;
  carBrand: string;
  carModel: string;
  carType: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  bookingDate: string;
  timeSlotId: string;
  timeSlotLabel: string;
  notes: string | null;
  status: string;
  createdAt: string;
}

interface SimpleService {
  id: string;
  name: string;
}

interface SimpleSlot {
  id: string;
  label: string;
}

export function BookingsManager({
  currencySymbol,
  currencyCode,
  whatsappNumber,
  services,
  slots,
}: {
  currencySymbol: string;
  currencyCode: string;
  whatsappNumber: string;
  services: SimpleService[];
  slots: SimpleSlot[];
}) {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<BookingRow | null>(null);
  const [saving, setSaving] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "12" });
      if (debouncedSearch) qs.set("search", debouncedSearch);
      if (statusFilter !== "ALL") qs.set("status", statusFilter);
      if (dateFilter) qs.set("date", dateFilter);

      const res = await fetch(`/api/admin/bookings?${qs.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to load bookings.");
        return;
      }
      setBookings(data.bookings ?? []);
      setTotal(data.pagination?.total ?? 0);
      setTotalPages(data.pagination?.totalPages ?? 1);
    } catch {
      setError("Network error while fetching bookings.");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter, dateFilter]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const qs = new URLSearchParams({ page: String(page), limit: "12" });
        if (debouncedSearch) qs.set("search", debouncedSearch);
        if (statusFilter !== "ALL") qs.set("status", statusFilter);
        if (dateFilter) qs.set("date", dateFilter);

        const res = await fetch(`/api/admin/bookings?${qs.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error ?? "Failed to load bookings.");
          return;
        }
        setBookings(data.bookings ?? []);
        setTotal(data.pagination?.total ?? 0);
        setTotalPages(data.pagination?.totalPages ?? 1);
      } catch {
        if (active) setError("Network error while fetching bookings.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [page, debouncedSearch, statusFilter, dateFilter]);

  const handleStatusChange = async (id: string, status: string) => {
    setError(null);
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not update status.");
      return;
    }
    setBookings((prev) =>
      prev.map((row) => (row.id === id ? data.booking : row))
    );
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Delete booking ${code}? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/bookings/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadBookings();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Delete failed.");
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/bookings/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: editing.customerName,
          mobile: editing.mobile,
          carBrand: editing.carBrand,
          carModel: editing.carModel,
          carType: editing.carType as CarType,
          serviceId: editing.serviceId,
          bookingDate: editing.bookingDate,
          timeSlotId: editing.timeSlotId,
          status: editing.status,
          notes: editing.notes ?? "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save booking.");
        return;
      }
      setEditing(null);
      await loadBookings();
    } finally {
      setSaving(false);
    }
  };

  const exportUrl = () => {
    const qs = new URLSearchParams();
    if (debouncedSearch) qs.set("search", debouncedSearch);
    if (statusFilter !== "ALL") qs.set("status", statusFilter);
    if (dateFilter) qs.set("date", dateFilter);
    return `/api/admin/bookings/export?${qs.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-[#1677FF] uppercase">
            Booking Pipeline
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Manage Bookings
          </h1>
          <p className="mt-1 text-sm text-[#8F98A6]">
            {total} total records matching current filters
          </p>
        </div>

        <a
          href={exportUrl()}
          className="inline-flex items-center gap-2 rounded-lg border border-[#2A303A] bg-[#1C2027] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#1677FF]"
        >
          <Download className="h-3.5 w-3.5 text-[#1677FF]" />
          Export CSV
        </a>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#2A303A] bg-[#15181E] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8F98A6]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search Booking ID, customer, mobile, car, or service..."
            className="w-full rounded-lg border border-[#2A303A] bg-[#101114] py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#8F98A6]/60 focus:border-[#1677FF] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white focus:border-[#1677FF] focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white focus:border-[#1677FF] focus:outline-none"
        />
        {(dateFilter || statusFilter !== "ALL" || searchInput) && (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setStatusFilter("ALL");
              setDateFilter("");
              setPage(1);
            }}
            className="text-xs font-medium text-[#1677FF] hover:text-[#2C86FF]"
          >
            Clear
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#2A303A] bg-[#15181E]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#2A303A] bg-[#1C2027]/70 text-[#C5CBD3] uppercase tracking-wider">
                <th className="px-5 py-3.5">ID / Customer</th>
                <th className="px-4 py-3.5">Vehicle</th>
                <th className="px-4 py-3.5">Service</th>
                <th className="px-4 py-3.5">Schedule</th>
                <th className="px-4 py-3.5 text-right">Amount</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A303A]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#8F98A6]">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#1677FF]" />
                    Loading bookings...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#8F98A6]">
                    No bookings found matching your filters.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => {
                  const meta = STATUS_MAP[b.status];
                  const waUrl = buildWhatsAppBookingUrl({
                    whatsappNumber: whatsappNumber || b.mobile,
                    bookingCode: b.bookingCode,
                    customerName: b.customerName,
                    carBrand: b.carBrand,
                    carModel: b.carModel,
                    carType: b.carType,
                    serviceName: b.serviceName,
                    bookingDate: b.bookingDate,
                    timeSlotLabel: b.timeSlotLabel,
                    priceFormatted: formatCurrency(
                      b.servicePrice,
                      currencySymbol,
                      currencyCode
                    ),
                  });
                  return (
                    <tr key={b.id} className="hover:bg-[#1C2027]/35">
                      <td className="px-5 py-4">
                        <div className="font-mono font-semibold text-white">
                          {b.bookingCode}
                        </div>
                        <div className="mt-0.5 text-white">{b.customerName}</div>
                        <div className="text-[#8F98A6]">{b.mobile}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-white">
                          {b.carBrand} {b.carModel}
                        </div>
                        <div className="text-[#8F98A6]">{b.carType}</div>
                      </td>
                      <td className="px-4 py-4 text-[#C5CBD3]">{b.serviceName}</td>
                      <td className="px-4 py-4 text-[#C5CBD3]">
                        <div>{formatDateDisplay(b.bookingDate)}</div>
                        <div className="text-[#8F98A6]">{b.timeSlotLabel}</div>
                      </td>
                      <td className="px-4 py-4 text-right font-mono font-semibold text-white">
                        {formatCurrency(b.servicePrice, currencySymbol, currencyCode)}
                      </td>
                      <td className="px-4 py-4">
                        <select
                          aria-label={`Status for ${b.bookingCode}`}
                          value={b.status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          className={cn(
                            "rounded-md border px-2.5 py-1.5 text-[11px] font-semibold focus:outline-none",
                            meta?.badgeClass,
                            "bg-[#101114]"
                          )}
                        >
                          {BOOKING_STATUSES.map((s) => (
                            <option
                              key={s.value}
                              value={s.value}
                              className="bg-[#101114] text-white"
                            >
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="WhatsApp summary"
                            className="rounded-lg border border-[#2A303A] p-2 text-emerald-400 hover:border-emerald-500/50"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setEditing({ ...b })}
                            title="Edit booking"
                            className="rounded-lg border border-[#2A303A] p-2 text-[#C5CBD3] hover:border-[#1677FF] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(b.id, b.bookingCode)}
                            title="Delete booking"
                            className="rounded-lg border border-[#2A303A] p-2 text-[#8F98A6] hover:border-rose-500/50 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[#2A303A] px-5 py-3.5 text-xs text-[#8F98A6]">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-md border border-[#2A303A] bg-[#101114] px-3 py-1.5 text-white disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-md border border-[#2A303A] bg-[#101114] px-3 py-1.5 text-white disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEdit}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#2A303A] bg-[#15181E] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-[#2A303A] pb-4">
              <div>
                <div className="font-mono text-xs text-[#1677FF]">
                  {editing.bookingCode}
                </div>
                <h2 className="font-display text-xl font-bold text-white">
                  Edit Booking
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-[#2A303A] p-2 text-[#C5CBD3] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Customer Name</label>
                <input
                  required
                  value={editing.customerName}
                  onChange={(e) => setEditing({ ...editing, customerName: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Mobile</label>
                <input
                  required
                  value={editing.mobile}
                  onChange={(e) => setEditing({ ...editing, mobile: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Car Brand</label>
                <input
                  required
                  value={editing.carBrand}
                  onChange={(e) => setEditing({ ...editing, carBrand: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Car Model</label>
                <input
                  required
                  value={editing.carModel}
                  onChange={(e) => setEditing({ ...editing, carModel: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Car Type</label>
                <select
                  value={editing.carType}
                  onChange={(e) => setEditing({ ...editing, carType: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                >
                  {CAR_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Service</label>
                <select
                  value={editing.serviceId}
                  onChange={(e) => setEditing({ ...editing, serviceId: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Date</label>
                <input
                  type="date"
                  value={editing.bookingDate}
                  onChange={(e) => setEditing({ ...editing, bookingDate: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Time Slot</label>
                <select
                  value={editing.timeSlotId}
                  onChange={(e) => setEditing({ ...editing, timeSlotId: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                >
                  {slots.map((sl) => (
                    <option key={sl.id} value={sl.id}>
                      {sl.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-[#C5CBD3]">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                >
                  {BOOKING_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-[#C5CBD3]">Notes</label>
                <textarea
                  rows={3}
                  value={editing.notes ?? ""}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#2A303A] pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-[#2A303A] px-4 py-2 text-xs font-medium text-[#C5CBD3]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2C86FF]"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
