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
  Plus,
  UserPlus,
  History,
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
  getTodayDateString,
} from "@/lib/format";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface StaffRef {
  id: string;
  name: string;
  email: string;
}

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
  paymentStatus: string;
  bookingDate: string;
  timeSlotId: string;
  timeSlotLabel: string;
  notes: string | null;
  staffNotes?: string | null;
  status: string;
  createdAt: string;
  staffAssignments?: Array<{
    id: string;
    roleInJob: string;
    status?: string;
    staffUser: StaffRef;
  }>;
  invoice?: {
    id: string;
    invoiceNumber: string;
    totalAmount: number;
    status: string;
  } | null;
}

interface SimpleService {
  id: string;
  name: string;
}

interface SimpleSlot {
  id: string;
  label: string;
}

interface BookingPermissions {
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canManage: boolean;
  canExport: boolean;
}

export function BookingsManager({
  currencySymbol,
  currencyCode,
  whatsappNumber,
  services,
  slots,
  staffOptions = [],
  permissions = { canCreate: true, canEdit: true, canDelete: true, canManage: true, canExport: true },
}: {
  currencySymbol: string;
  currencyCode: string;
  whatsappNumber: string;
  services: SimpleService[];
  slots: SimpleSlot[];
  staffOptions?: StaffRef[];
  permissions?: BookingPermissions;
}) {
  const toast = useToast();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<BookingRow | null>(null);
  const [saving, setSaving] = useState(false);

  const makeEmptyCreateForm = () => ({
    customerName: "",
    mobile: "",
    carBrand: "",
    carModel: "",
    carType: "SEDAN" as CarType,
    serviceId: services[0]?.id ?? "",
    bookingDate: getTodayDateString(),
    timeSlotId: slots[0]?.id ?? "",
    notes: "",
    initialStatus: "CONFIRMED" as "PENDING" | "CONFIRMED",
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(makeEmptyCreateForm);

  const [assignTarget, setAssignTarget] = useState<BookingRow | null>(null);
  const [assignStaffId, setAssignStaffId] = useState(staffOptions[0]?.id ?? "");
  const [assignRole, setAssignRole] = useState("Wash Specialist");

  const [historyTarget, setHistoryTarget] = useState<BookingRow | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyRows, setHistoryRows] = useState<
    Array<{ id: string; fromStatus: string | null; toStatus: string; changedByRole: string; note: string | null; createdAt: string }>
  >([]);

  const [deleteTarget, setDeleteTarget] = useState<BookingRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "12" });
      if (debouncedSearch) qs.set("search", debouncedSearch);
      if (statusFilter !== "ALL") qs.set("status", statusFilter);
      if (dateFilter) qs.set("date", dateFilter);

      const res = await fetch(`/api/admin/bookings?${qs.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error ?? "Failed to load bookings.");
        return;
      }
      setBookings(data.bookings ?? []);
      setTotal(data.pagination?.total ?? 0);
      const nextTotalPages = data.pagination?.totalPages ?? 1;
      setTotalPages(nextTotalPages);
      if (page > nextTotalPages) {
        setPage(nextTotalPages);
      }
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter, dateFilter, toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadBookings();
    }, 0);
    return () => clearTimeout(t);
  }, [loadBookings]);

  const handleStatusChange = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error("Update failed", data.error ?? "Could not update status.");
      return;
    }
    setBookings((prev) => prev.map((row) => (row.id === id ? data.booking : row)));
    toast.success("Status updated", `${data.booking.bookingCode} → ${status}`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/bookings/${deleteTarget.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error("Delete failed", data.error ?? "Permission denied.");
        return;
      }
      toast.success("Booking deleted", deleteTarget.bookingCode);
      setDeleteTarget(null);
      await loadBookings();
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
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
        toast.error("Save failed", data.error ?? "Could not save booking.");
        return;
      }
      toast.success("Booking updated", editing.bookingCode);
      setEditing(null);
      await loadBookings();
    } finally {
      setSaving(false);
    }
  };

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Create failed", data.error ?? "Could not create booking.");
        return;
      }
      toast.success("Manual booking created", data.booking.bookingCode);
      setCreateOpen(false);
      setCreateForm(makeEmptyCreateForm());
      setPage(1);
      await loadBookings();
    } finally {
      setSaving(false);
    }
  };

  const handleAssignStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTarget || !assignStaffId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/bookings/${assignTarget.id}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffUserId: assignStaffId, roleInJob: assignRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Assign failed", data.error ?? "Could not assign staff.");
        return;
      }
      toast.success("Staff assigned", `${assignTarget.bookingCode}`);
      setAssignTarget(null);
      await loadBookings();
    } finally {
      setSaving(false);
    }
  };

  const handleUnassignStaff = async (bookingId: string, staffUserId: string) => {
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/bookings/${bookingId}/assign?staffUserId=${encodeURIComponent(staffUserId)}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error("Unassign failed", data.error ?? "Could not remove staff assignment.");
        return;
      }
      toast.success("Staff removed from booking");
      setAssignTarget((prev) =>
        prev
          ? {
              ...prev,
              staffAssignments: prev.staffAssignments?.filter(
                (a) => a.staffUser.id !== staffUserId
              ),
            }
          : null
      );
      await loadBookings();
    } finally {
      setSaving(false);
    }
  };

  const openHistory = async (b: BookingRow) => {
    setHistoryTarget(b);
    setHistoryRows([]);
    setHistoryLoading(true);
    try {
      const res = await fetch(`/api/admin/bookings/${b.id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error ?? "Unable to load status history.");
        return;
      }
      setHistoryRows(data.booking?.statusHistory ?? []);
    } finally {
      setHistoryLoading(false);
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
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            Booking Pipeline
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
            Manage Bookings
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            {total} total records matching current filters
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {permissions.canCreate && (
            <button
              type="button"
              onClick={() => {
                setCreateForm(makeEmptyCreateForm());
                setCreateOpen(true);
              }}
              className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Manual Booking
            </button>
          )}
          {permissions.canExport && (
            <a
              href={exportUrl()}
              className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface-elevated px-4 py-2.5 text-xs font-semibold text-fg-primary transition-colors hover:border-accent"
            >
              <Download className="h-3.5 w-3.5 text-accent-text" />
              Export CSV
            </a>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-hairline bg-surface p-4 surface-shadow md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-fg-muted" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search Booking ID, customer, mobile, car, or service..."
            className="w-full rounded-lg border border-hairline bg-surface-input py-2.5 pr-4 pl-10 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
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
              className="text-xs font-medium text-accent-text hover:underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-hairline bg-surface surface-shadow">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-surface-elevated/80 tracking-wider text-fg-secondary uppercase">
                <th className="px-5 py-3.5">ID / Customer</th>
                <th className="px-4 py-3.5">Vehicle</th>
                <th className="px-4 py-3.5">Service</th>
                <th className="px-4 py-3.5">Assigned Staff</th>
                <th className="px-4 py-3.5">Schedule</th>
                <th className="px-4 py-3.5 text-right">Amount</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-fg-muted">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-accent-text" />
                    Loading bookings...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-fg-muted">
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
                    priceFormatted: formatCurrency(b.servicePrice, currencySymbol, currencyCode),
                  });
                  return (
                    <tr key={b.id} className="hover:bg-surface-hover/40">
                      <td className="px-5 py-4">
                        <div className="font-mono font-semibold text-fg-primary">{b.bookingCode}</div>
                        <div className="mt-0.5 text-fg-primary">{b.customerName}</div>
                        <div className="text-fg-muted">{b.mobile}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-fg-primary">{b.carBrand} {b.carModel}</div>
                        <div className="text-fg-muted">{b.carType}</div>
                      </td>
                      <td className="px-4 py-4 text-fg-secondary">{b.serviceName}</td>
                      <td className="px-4 py-4">
                        {b.staffAssignments && b.staffAssignments.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {b.staffAssignments.map((a) => (
                              <span key={a.id} className="rounded bg-heritage-soft px-2 py-0.5 text-[10px] font-semibold text-heritage-bright">
                                {a.staffUser.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-fg-muted">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-fg-secondary">
                        <div>{formatDateDisplay(b.bookingDate)}</div>
                        <div className="text-fg-muted">{b.timeSlotLabel}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right font-mono font-semibold text-fg-primary">
                        {formatCurrency(b.servicePrice, currencySymbol, currencyCode)}
                        <div className="text-[10px] font-normal text-fg-muted">{b.paymentStatus}</div>
                      </td>
                      <td className="px-4 py-4">
                        {permissions.canEdit ? (
                          <select
                            aria-label={`Status for ${b.bookingCode}`}
                            value={b.status}
                            onChange={(e) => handleStatusChange(b.id, e.target.value)}
                            className={cn("rounded-md border px-2.5 py-1.5 text-[11px] font-semibold focus:outline-none", meta?.badgeClass)}
                          >
                            {BOOKING_STATUSES.map((s) => (
                              <option key={s.value} value={s.value} className="bg-surface text-fg-primary">
                                {s.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className={cn("inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold", meta?.badgeClass)}>
                            {meta?.label ?? b.status}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {permissions.canManage && staffOptions.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setAssignTarget(b);
                                setAssignStaffId(staffOptions[0]?.id ?? "");
                              }}
                              title="Assign staff"
                              className="rounded-lg border border-hairline p-2 text-heritage-bright hover:border-heritage"
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openHistory(b)}
                            title="Status history"
                            className="rounded-lg border border-hairline p-2 text-fg-secondary hover:border-brass"
                          >
                            <History className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="WhatsApp summary"
                            className="rounded-lg border border-hairline p-2 text-success-fg hover:border-success-border"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                          {permissions.canEdit && (
                            <button
                              type="button"
                              onClick={() => setEditing({ ...b })}
                              title="Edit booking"
                              className="rounded-lg border border-hairline p-2 text-fg-secondary hover:border-accent hover:text-fg-primary"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {permissions.canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(b)}
                              title="Delete booking"
                              className="rounded-lg border border-hairline p-2 text-fg-muted hover:border-danger-border hover:text-danger-fg"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-hairline px-5 py-3.5 text-xs text-fg-muted">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="inline-flex items-center gap-1 rounded-md border border-hairline bg-surface-input px-3 py-1.5 text-fg-primary disabled:opacity-40">
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="inline-flex items-center gap-1 rounded-md border border-hairline bg-surface-input px-3 py-1.5 text-fg-primary disabled:opacity-40">
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Create Manual Booking Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form onSubmit={handleCreateManual} className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-hairline bg-surface p-6 elevated-shadow">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-display text-xl font-bold text-fg-primary">Create Manual Booking</h2>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="h-4 w-4 text-fg-muted" /></button>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input required placeholder="Customer Name" value={createForm.customerName} onChange={(e) => setCreateForm({ ...createForm, customerName: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <input required placeholder="Mobile Number" value={createForm.mobile} onChange={(e) => setCreateForm({ ...createForm, mobile: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <input required placeholder="Car Brand" value={createForm.carBrand} onChange={(e) => setCreateForm({ ...createForm, carBrand: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <input required placeholder="Car Model" value={createForm.carModel} onChange={(e) => setCreateForm({ ...createForm, carModel: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <select value={createForm.carType} onChange={(e) => setCreateForm({ ...createForm, carType: e.target.value as CarType })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                {CAR_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
              <select value={createForm.serviceId} onChange={(e) => setCreateForm({ ...createForm, serviceId: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input type="date" required value={createForm.bookingDate} onChange={(e) => setCreateForm({ ...createForm, bookingDate: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <select value={createForm.timeSlotId} onChange={(e) => setCreateForm({ ...createForm, timeSlotId: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                {slots.map((sl) => <option key={sl.id} value={sl.id}>{sl.label}</option>)}
              </select>
              <select value={createForm.initialStatus} onChange={(e) => setCreateForm({ ...createForm, initialStatus: e.target.value as "PENDING" | "CONFIRMED" })} className="sm:col-span-2 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                <option value="CONFIRMED">Confirmed</option>
                <option value="PENDING">Pending</option>
              </select>
              <textarea rows={2} placeholder="Notes (optional)" value={createForm.notes} onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })} className="sm:col-span-2 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-hairline pt-4">
              <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-hairline px-4 py-2 text-xs text-fg-secondary">Cancel</button>
              <button type="submit" disabled={saving || services.length === 0 || slots.length === 0} className="btn-pahadi rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-50">
                {saving ? "Creating..." : "Create Booking"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assign Staff Modal */}
      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form onSubmit={handleAssignStaff} className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 elevated-shadow">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-display text-lg font-bold text-fg-primary">
                Assign Staff — {assignTarget.bookingCode}
              </h2>
              <button type="button" onClick={() => setAssignTarget(null)}><X className="h-4 w-4 text-fg-muted" /></button>
            </div>
            <div className="mt-4 space-y-4">
              {assignTarget.staffAssignments && assignTarget.staffAssignments.length > 0 && (
                <div className="space-y-1.5 rounded-lg border border-hairline bg-surface-input p-3">
                  <div className="text-[11px] font-semibold text-fg-muted uppercase">Currently Assigned</div>
                  {assignTarget.staffAssignments.map((a) => (
                    <div key={a.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-fg-primary">
                        {a.staffUser.name} <span className="text-fg-muted">({a.roleInJob})</span>
                      </span>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleUnassignStaff(assignTarget.id, a.staffUser.id)}
                        className="text-[11px] font-semibold text-danger-fg hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Staff Member</label>
                <select value={assignStaffId} onChange={(e) => setAssignStaffId(e.target.value)} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                  {staffOptions.map((st) => (
                    <option key={st.id} value={st.id}>{st.name} ({st.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Job Role</label>
                <input value={assignRole} onChange={(e) => setAssignRole(e.target.value)} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-hairline pt-4">
              <button type="button" onClick={() => setAssignTarget(null)} className="rounded-lg border border-hairline px-4 py-2 text-xs text-fg-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-pahadi rounded-lg px-5 py-2 text-xs font-semibold">Assign</button>
            </div>
          </form>
        </div>
      )}

      {/* Status History Modal */}
      {historyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm" onClick={() => setHistoryTarget(null)}>
          <div className="w-full max-w-lg rounded-2xl border border-hairline bg-surface p-6 elevated-shadow" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-display text-lg font-bold text-fg-primary">History — {historyTarget.bookingCode}</h2>
              <button type="button" onClick={() => setHistoryTarget(null)}><X className="h-4 w-4 text-fg-muted" /></button>
            </div>
            <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto">
              {historyLoading ? (
                <div className="py-8 text-center">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" />
                </div>
              ) : historyRows.length === 0 ? (
                <div className="py-8 text-center text-xs text-fg-muted">No status history recorded yet.</div>
              ) : (
                historyRows.map((h) => (
                  <div key={h.id} className="rounded-lg border border-hairline bg-surface-input p-3 text-xs">
                    <div className="font-semibold text-fg-primary">
                      {h.fromStatus ? `${h.fromStatus} → ` : ""}{h.toStatus}
                    </div>
                    <div className="mt-0.5 text-fg-muted">{h.changedByRole} &bull; {new Date(h.createdAt).toLocaleString("en-IN")}</div>
                    {h.note && <div className="mt-1 text-fg-secondary">{h.note}</div>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form onSubmit={handleSaveEdit} className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-hairline bg-surface p-5 elevated-shadow sm:p-8">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <div className="font-mono text-xs text-accent-text">{editing.bookingCode}</div>
                <h2 className="font-display text-xl font-bold text-fg-primary">Edit Booking</h2>
              </div>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-hairline p-2 text-fg-secondary hover:text-fg-primary">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input required value={editing.customerName} onChange={(e) => setEditing({ ...editing, customerName: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <input required value={editing.mobile} onChange={(e) => setEditing({ ...editing, mobile: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <input required value={editing.carBrand} onChange={(e) => setEditing({ ...editing, carBrand: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <input required value={editing.carModel} onChange={(e) => setEditing({ ...editing, carModel: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <select value={editing.carType} onChange={(e) => setEditing({ ...editing, carType: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                {CAR_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
              <select value={editing.serviceId} onChange={(e) => setEditing({ ...editing, serviceId: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <input type="date" value={editing.bookingDate} onChange={(e) => setEditing({ ...editing, bookingDate: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <select value={editing.timeSlotId} onChange={(e) => setEditing({ ...editing, timeSlotId: e.target.value })} className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                {slots.map((sl) => <option key={sl.id} value={sl.id}>{sl.label}</option>)}
              </select>
              <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="sm:col-span-2 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                {BOOKING_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <textarea rows={3} placeholder="Customer notes" value={editing.notes ?? ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} className="sm:col-span-2 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              {(editing.staffNotes || editing.invoice) && (
                <div className="sm:col-span-2 grid grid-cols-1 gap-3 rounded-lg border border-hairline bg-surface-elevated/60 p-3.5 text-xs sm:grid-cols-2">
                  <div>
                    <div className="font-semibold text-fg-muted uppercase">Invoice</div>
                    <div className="mt-0.5 font-mono text-fg-primary">
                      {editing.invoice
                        ? `${editing.invoice.invoiceNumber} • ${formatCurrency(editing.invoice.totalAmount, currencySymbol, currencyCode)} (${editing.invoice.status})`
                        : "Not generated"}
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-fg-muted uppercase">Latest Staff Notes</div>
                    <div className="mt-0.5 text-fg-secondary">{editing.staffNotes || "—"}</div>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-hairline pt-4">
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-hairline px-4 py-2 text-xs font-medium text-fg-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold">
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Booking?"
        message={`Permanently delete booking ${deleteTarget?.bookingCode} for ${deleteTarget?.customerName}? This action cannot be undone.`}
        confirmLabel="Delete Booking"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
