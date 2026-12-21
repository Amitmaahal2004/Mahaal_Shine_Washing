"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  UserPlus,
  Ban,
  CheckCircle2,
  Eye,
  X,
  Loader2,
  Phone,
  Pencil,
} from "lucide-react";
import { cn, formatCurrency, formatDateDisplay } from "@/lib/format";
import { STATUS_MAP } from "@/lib/constants";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface CustomerRow {
  id: string;
  name: string;
  mobile: string;
  email: string | null;
  address: string | null;
  vehicleNotes: string | null;
  notes: string | null;
  isBlocked: boolean;
  blockReason: string | null;
  hasAccount: boolean;
  totalBookings: number;
  completedBookings: number;
  lastBookingDate: string | null;
  totalSpent: number | null;
}

interface CustomerDetail {
  id: string;
  name: string;
  mobile: string;
  email: string | null;
  address: string | null;
  vehicleNotes: string | null;
  notes: string | null;
  isBlocked: boolean;
  bookings: Array<{
    id: string;
    bookingCode: string;
    serviceName: string;
    carBrand: string;
    carModel: string;
    bookingDate: string;
    servicePrice: number;
    status: string;
  }>;
}

export function CustomersManager({
  currencySymbol,
  currencyCode,
}: {
  currencySymbol: string;
  currencyCode: string;
}) {
  const toast = useToast();
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [canViewFinancials, setCanViewFinancials] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<CustomerRow | null>(null);
  const [form, setForm] = useState({ name: "", mobile: "", email: "", address: "", vehicleNotes: "", notes: "" });
  const [saving, setSaving] = useState(false);

  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [blockTarget, setBlockTarget] = useState<CustomerRow | null>(null);
  const [blocking, setBlocking] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status: statusFilter });
      if (search.trim()) qs.set("search", search.trim());
      const res = await fetch(`/api/admin/customers?${qs.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Access error", data.error ?? "Could not load customers.");
        return;
      }
      setCustomers(data.customers ?? []);
      setCanViewFinancials(Boolean(data.canViewFinancials));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const openDetail = async (id: string) => {
    const res = await fetch(`/api/admin/customers/${id}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      toast.error("Error", data.error ?? "Could not load customer profile.");
      return;
    }
    setDetail(data.customer);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editTarget ? `/api/admin/customers/${editTarget.id}` : "/api/admin/customers";
      const method = editTarget ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Save failed", data.error ?? "Could not save customer.");
        return;
      }
      toast.success(editTarget ? "Customer updated" : "Customer added");
      setShowCreate(false);
      setEditTarget(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const toggleBlock = async () => {
    if (!blockTarget) return;
    setBlocking(true);
    try {
      const nextBlocked = !blockTarget.isBlocked;
      const res = await fetch(`/api/admin/customers/${blockTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isBlocked: nextBlocked,
          blockReason: nextBlocked ? "Blocked by administrator" : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Action failed", data.error ?? "Could not update status.");
        return;
      }
      toast.success(nextBlocked ? "Customer blocked" : "Customer unblocked");
      setBlockTarget(null);
      await load();
    } finally {
      setBlocking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            Customer Relationship Manager
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">Customers</h1>
          <p className="mt-1 text-sm text-fg-muted">
            {customers.length} customer profiles &bull; Booking &amp; spending history
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditTarget(null);
            setForm({ name: "", mobile: "", email: "", address: "", vehicleNotes: "", notes: "" });
            setShowCreate(true);
          }}
          className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
        >
          <UserPlus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-hairline bg-surface p-4 surface-shadow sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-fg-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, mobile, or email..."
            className="w-full rounded-lg border border-hairline bg-surface-input py-2.5 pr-4 pl-10 text-sm text-fg-primary focus:border-accent focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
        >
          <option value="ALL">All Customers</option>
          <option value="ACTIVE">Active</option>
          <option value="BLOCKED">Blocked</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-hairline bg-surface surface-shadow">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-surface-elevated/80 tracking-wider text-fg-secondary uppercase">
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Account</th>
                <th className="px-4 py-3.5 text-right">Bookings</th>
                {canViewFinancials && <th className="px-4 py-3.5 text-right">Total Spent</th>}
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading ? (
                <tr>
                  <td colSpan={canViewFinancials ? 7 : 6} className="py-12 text-center text-fg-muted">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" />
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={canViewFinancials ? 7 : 6} className="py-12 text-center text-fg-muted">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-hover/40">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-fg-primary">{c.name}</div>
                      {c.lastBookingDate && (
                        <div className="text-fg-muted">Last visit: {formatDateDisplay(c.lastBookingDate)}</div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <a href={`tel:${c.mobile}`} className="inline-flex items-center gap-1 text-fg-primary hover:text-accent-text">
                        <Phone className="h-3 w-3 text-heritage-bright" />
                        {c.mobile}
                      </a>
                      <div className="text-fg-muted">{c.email ?? "—"}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                          c.hasAccount
                            ? "border-heritage-border bg-heritage-soft text-heritage-bright"
                            : "border-hairline bg-surface-elevated text-fg-muted"
                        )}
                      >
                        {c.hasAccount ? "Registered" : "Guest"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-fg-primary">
                      {c.totalBookings} ({c.completedBookings} done)
                    </td>
                    {canViewFinancials && (
                      <td className="px-4 py-4 text-right font-mono font-semibold text-fg-primary">
                        {formatCurrency(c.totalSpent ?? 0, currencySymbol, currencyCode)}
                      </td>
                    )}
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                          c.isBlocked
                            ? "border-danger-border bg-danger-soft text-danger-fg"
                            : "border-success-border bg-success-soft text-success-fg"
                        )}
                      >
                        {c.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetail(c.id)}
                          title="View booking history"
                          className="rounded-lg border border-hairline p-2 text-fg-secondary hover:border-heritage hover:text-fg-primary"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditTarget(c);
                            setForm({
                              name: c.name,
                              mobile: c.mobile,
                              email: c.email ?? "",
                              address: c.address ?? "",
                              vehicleNotes: c.vehicleNotes ?? "",
                              notes: c.notes ?? "",
                            });
                            setShowCreate(true);
                          }}
                          title="Edit customer"
                          className="rounded-lg border border-hairline p-2 text-fg-secondary hover:border-accent hover:text-fg-primary"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setBlockTarget(c)}
                          title={c.isBlocked ? "Unblock customer" : "Block customer"}
                          className={cn(
                            "rounded-lg border border-hairline p-2",
                            c.isBlocked
                              ? "text-success-fg hover:border-success-border"
                              : "text-fg-muted hover:border-danger-border hover:text-danger-fg"
                          )}
                        >
                          {c.isBlocked ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl border border-hairline bg-surface p-6 elevated-shadow"
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-display text-lg font-bold text-fg-primary">
                {editTarget ? "Edit Customer" : "Add New Customer"}
              </h2>
              <button type="button" onClick={() => setShowCreate(false)}>
                <X className="h-4 w-4 text-fg-muted" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-fg-secondary">Mobile *</label>
                  <input
                    required
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-fg-secondary">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Vehicle Notes</label>
                <textarea
                  rows={2}
                  value={form.vehicleNotes}
                  onChange={(e) => setForm({ ...form, vehicleNotes: e.target.value })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-hairline pt-4">
              <button type="button" onClick={() => setShowCreate(false)} className="rounded-lg border border-hairline px-4 py-2 text-xs text-fg-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold">
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Profile & Booking History Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm" onClick={() => setDetail(null)}>
          <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-hairline bg-surface p-6 elevated-shadow" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-hairline pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-fg-primary">{detail.name}</h2>
                <p className="text-xs text-fg-muted">{detail.mobile} &bull; {detail.email ?? "No email"}</p>
              </div>
              <button type="button" onClick={() => setDetail(null)}>
                <X className="h-5 w-5 text-fg-muted" />
              </button>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-semibold tracking-wider text-fg-secondary uppercase">
                Booking History ({detail.bookings.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {detail.bookings.map((b) => {
                  const meta = STATUS_MAP[b.status];
                  return (
                    <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface-input px-4 py-3 text-xs">
                      <div>
                        <div className="font-mono font-semibold text-fg-primary">{b.bookingCode} &bull; {b.serviceName}</div>
                        <div className="text-fg-muted">{b.carBrand} {b.carModel} &bull; {formatDateDisplay(b.bookingDate)}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        {canViewFinancials && (
                          <span className="font-mono font-semibold text-fg-primary">
                            {formatCurrency(b.servicePrice, currencySymbol, currencyCode)}
                          </span>
                        )}
                        <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-semibold", meta?.badgeClass)}>
                          {meta?.label ?? b.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(blockTarget)}
        title={blockTarget?.isBlocked ? "Unblock Customer Account?" : "Block Customer Account?"}
        message={
          blockTarget?.isBlocked
            ? `Allow ${blockTarget.name} to sign in and create new bookings again.`
            : `Block ${blockTarget?.name} from signing in or submitting bookings? Active sessions will be revoked immediately.`
        }
        confirmLabel={blockTarget?.isBlocked ? "Unblock Account" : "Block Account"}
        tone={blockTarget?.isBlocked ? "primary" : "danger"}
        loading={blocking}
        onConfirm={toggleBlock}
        onCancel={() => setBlockTarget(null)}
      />
    </div>
  );
}
