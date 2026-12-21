"use client";

import { useCallback, useEffect, useState } from "react";
import { FileText, Plus, Printer, Search, Loader2, X, IndianRupee } from "lucide-react";
import { cn, formatCurrency, formatDateDisplay } from "@/lib/format";
import { useToast } from "@/components/ui/ToastProvider";

interface PaymentRow {
  id: string;
  amount: number;
  method: string;
  status: string;
  referenceNo: string | null;
  paidAt: string;
}

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: string;
  issuedAt: string;
  notes: string | null;
  customer: { id: string; name: string; mobile: string; email: string | null };
  booking: {
    id: string;
    bookingCode: string;
    serviceName: string;
    carBrand: string;
    carModel: string;
    bookingDate: string;
  };
  payments: PaymentRow[];
}

export function InvoicesManager({
  currencySymbol,
  currencyCode,
}: {
  currencySymbol: string;
  currencyCode: string;
}) {
  const toast = useToast();
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [summary, setSummary] = useState({ totalBilled: 0, totalCollected: 0, unpaidCount: 0, paidCount: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [payTarget, setPayTarget] = useState<InvoiceRow | null>(null);
  const [payForm, setPayForm] = useState({ amount: "", method: "UPI", referenceNo: "", notes: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status: statusFilter });
      if (search.trim()) qs.set("search", search.trim());
      const res = await fetch(`/api/admin/invoices?${qs.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Access denied", data.error ?? "Unable to load invoices.");
        return;
      }
      setInvoices(data.invoices ?? []);
      setSummary(data.summary ?? { totalBilled: 0, totalCollected: 0, unpaidCount: 0, paidCount: 0 });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void load();
    }, 250);
    return () => clearTimeout(t);
  }, [load]);

  const recordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/invoices/${payTarget.id}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(payForm.amount),
          method: payForm.method,
          status: "COMPLETED",
          referenceNo: payForm.referenceNo || undefined,
          notes: payForm.notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Payment failed", data.error ?? "Could not record payment.");
        return;
      }
      toast.success("Payment recorded", `Invoice ${payTarget.invoiceNumber} updated.`);
      setPayTarget(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const badgeTone = (status: string) =>
    status === "PAID"
      ? "border-success-border bg-success-soft text-success-fg"
      : status === "PARTIAL"
      ? "border-warning-border bg-warning-soft text-warning-fg"
      : status === "VOID"
      ? "border-hairline bg-surface-elevated text-fg-muted"
      : "border-danger-border bg-danger-soft text-danger-fg";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            Billing &amp; Revenue
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
            Invoices &amp; Payments
          </h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-fg-primary hover:border-accent"
        >
          <Printer className="h-3.5 w-3.5" />
          Print Ledger
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow">
          <div className="text-xs text-fg-muted">Total Billed</div>
          <div className="mt-2 font-display text-2xl font-bold text-fg-primary">
            {formatCurrency(summary.totalBilled, currencySymbol, currencyCode)}
          </div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow">
          <div className="text-xs text-fg-muted">Total Collected</div>
          <div className="mt-2 font-display text-2xl font-bold text-success-fg">
            {formatCurrency(summary.totalCollected, currencySymbol, currencyCode)}
          </div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow">
          <div className="text-xs text-fg-muted">Paid Invoices</div>
          <div className="mt-2 font-display text-2xl font-bold text-heritage-bright">{summary.paidCount}</div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow">
          <div className="text-xs text-fg-muted">Unpaid Invoices</div>
          <div className="mt-2 font-display text-2xl font-bold text-danger-fg">{summary.unpaidCount}</div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-hairline bg-surface p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-fg-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice #, booking ID, or customer..."
            className="w-full rounded-lg border border-hairline bg-surface-input py-2.5 pr-4 pl-10 text-sm text-fg-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
        >
          <option value="ALL">All Statuses</option>
          <option value="UNPAID">Unpaid</option>
          <option value="PARTIAL">Partial</option>
          <option value="PAID">Paid</option>
          <option value="VOID">Void</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-hairline bg-surface surface-shadow">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-surface-elevated/80 tracking-wider text-fg-secondary uppercase">
                <th className="px-5 py-3.5">Invoice</th>
                <th className="px-4 py-3.5">Customer &amp; Booking</th>
                <th className="px-4 py-3.5 text-right">Subtotal</th>
                <th className="px-4 py-3.5 text-right">Tax</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-4 py-3.5 text-right">Paid</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" />
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-fg-muted">
                    No invoices found.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const paid = inv.payments
                    .filter((p) => p.status === "COMPLETED")
                    .reduce((s, p) => s + p.amount, 0);
                  const balance = Math.max(0, inv.totalAmount - paid);
                  return (
                    <tr key={inv.id} className="hover:bg-surface-hover/40">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 font-mono font-semibold text-fg-primary">
                          <FileText className="h-3.5 w-3.5 text-accent-text" />
                          {inv.invoiceNumber}
                        </div>
                        <div className="text-fg-muted">{formatDateDisplay(inv.booking.bookingDate)}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-fg-primary">{inv.customer.name}</div>
                        <div className="text-fg-muted">
                          {inv.booking.bookingCode} &bull; {inv.booking.serviceName}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-fg-secondary">
                        {formatCurrency(inv.subtotal, currencySymbol, currencyCode)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-fg-muted">
                        {formatCurrency(inv.taxAmount, currencySymbol, currencyCode)} ({inv.taxRate}%)
                      </td>
                      <td className="px-4 py-4 text-right font-mono font-semibold text-fg-primary">
                        {formatCurrency(inv.totalAmount, currencySymbol, currencyCode)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-success-fg">
                        {formatCurrency(paid, currencySymbol, currencyCode)}
                      </td>
                      <td className="px-4 py-4">
                        <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-semibold", badgeTone(inv.status))}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {inv.status !== "PAID" && inv.status !== "VOID" && (
                          <button
                            type="button"
                            onClick={() => {
                              setPayTarget(inv);
                              setPayForm({ amount: String(balance), method: "UPI", referenceNo: "", notes: "" });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-success-border bg-success-soft px-3 py-1.5 text-[11px] font-semibold text-success-fg hover:brightness-110"
                          >
                            <Plus className="h-3 w-3" />
                            Pay
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form onSubmit={recordPayment} className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 elevated-shadow">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div className="flex items-center gap-2">
                <IndianRupee className="h-5 w-5 text-success-fg" />
                <h2 className="font-display text-lg font-bold text-fg-primary">
                  Record Payment — {payTarget.invoiceNumber}
                </h2>
              </div>
              <button type="button" onClick={() => setPayTarget(null)}>
                <X className="h-4 w-4 text-fg-muted" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Amount ({currencySymbol})</label>
                <input type="number" min={1} required value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Payment Method</label>
                <select value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                  <option value="UPI">UPI</option>
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Reference / Txn ID (Optional)</label>
                <input value={payForm.referenceNo} onChange={(e) => setPayForm({ ...payForm, referenceNo: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-hairline pt-4">
              <button type="button" onClick={() => setPayTarget(null)} className="rounded-lg border border-hairline px-4 py-2 text-xs text-fg-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-pahadi rounded-lg px-5 py-2 text-xs font-semibold">
                {saving ? "Recording..." : "Record Payment"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
