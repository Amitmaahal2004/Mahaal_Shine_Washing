"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Car,
  Loader2,
  RotateCcw,
  Search,
  XCircle,
  Plus,
  Printer,
  FileText,
} from "lucide-react";
import { STATUS_MAP } from "@/lib/constants";
import { cn, formatCurrency, formatDateDisplay } from "@/lib/format";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface CustBooking {
  id: string;
  bookingCode: string;
  mobile: string;
  carBrand: string;
  carModel: string;
  carType: string;
  serviceName: string;
  servicePrice: number;
  paymentStatus: string;
  bookingDate: string;
  timeSlotLabel: string;
  status: string;
  service?: { slug: string } | null;
}

interface CustInvoice {
  id: string;
  invoiceNumber: string;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  status: string;
  issuedAt: string;
  booking: {
    bookingCode: string;
    serviceName: string;
    carBrand: string;
    carModel: string;
    bookingDate: string;
  };
}

export function CustomerDashboardClient({
  currencySymbol,
  currencyCode,
  mode = "bookings",
}: {
  currencySymbol: string;
  currencyCode: string;
  mode?: "bookings" | "invoices";
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingCount: 0,
    completedCount: 0,
    unpaidInvoices: 0,
  });
  const [bookings, setBookings] = useState<CustBooking[]>([]);
  const [invoices, setInvoices] = useState<CustInvoice[]>([]);
  const [today, setToday] = useState("");
  const [cancelTarget, setCancelTarget] = useState<CustBooking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/customer/dashboard", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error ?? "Unable to load your dashboard.");
        return;
      }
      setStats(data.stats);
      setBookings(data.bookings ?? []);
      setInvoices(data.invoices ?? []);
      setToday(data.today ?? "");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/customer/bookings/${cancelTarget.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Cancelled by customer from portal" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Cannot cancel", data.error ?? "Unable to cancel booking.");
        return;
      }
      toast.success("Booking cancelled", cancelTarget.bookingCode);
      setCancelTarget(null);
      await load();
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-accent-text" />
      </div>
    );
  }

  if (mode === "invoices") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold tracking-[0.22em] text-accent-text uppercase">
              Billing History
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">My Invoices</h1>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-fg-primary"
          >
            <Printer className="h-4 w-4" />
            Print Statements
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {invoices.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-surface p-10 text-center text-sm text-fg-muted md:col-span-2">
              No invoices yet. Invoices are generated automatically when you book a wash.
            </div>
          ) : (
            invoices.map((inv) => (
              <div key={inv.id} className="rounded-2xl border border-hairline bg-surface p-5 surface-shadow">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-fg-primary">
                      <FileText className="h-4 w-4 text-accent-text" />
                      {inv.invoiceNumber}
                    </div>
                    <div className="text-xs text-fg-muted">
                      {inv.booking.bookingCode} &bull; {formatDateDisplay(inv.booking.bookingDate)}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                      inv.status === "PAID"
                        ? "border-success-border bg-success-soft text-success-fg"
                        : inv.status === "VOID"
                        ? "border-hairline bg-surface-elevated text-fg-muted"
                        : "border-warning-border bg-warning-soft text-warning-fg"
                    )}
                  >
                    {inv.status}
                  </span>
                </div>
                <div className="mt-4 space-y-1.5 border-t border-hairline pt-4 text-xs">
                  <div className="flex justify-between text-fg-secondary">
                    <span>{inv.booking.serviceName} ({inv.booking.carBrand} {inv.booking.carModel})</span>
                    <span className="font-mono">{formatCurrency(inv.subtotal, currencySymbol, currencyCode)}</span>
                  </div>
                  <div className="flex justify-between text-fg-muted">
                    <span>Tax ({inv.taxRate}%)</span>
                    <span className="font-mono">{formatCurrency(inv.taxAmount, currencySymbol, currencyCode)}</span>
                  </div>
                  <div className="flex justify-between border-t border-hairline pt-2 font-display text-base font-bold text-fg-primary">
                    <span>Total</span>
                    <span>{formatCurrency(inv.totalAmount, currencySymbol, currencyCode)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  const upcoming = bookings.filter(
    (b) => b.bookingDate >= today && b.status !== "CANCELLED" && b.status !== "COMPLETED"
  );
  const past = bookings.filter((b) => !upcoming.some((u) => u.id === b.id));

  const renderCard = (b: CustBooking) => {
    const meta = STATUS_MAP[b.status];
    const canCancel = b.status === "PENDING" || b.status === "CONFIRMED";
    const rebookHref = b.service?.slug
      ? `/book?service=${encodeURIComponent(b.service.slug)}&vehicle=${b.carType}`
      : `/book?vehicle=${b.carType}`;

    return (
      <article key={b.id} className="overflow-hidden rounded-2xl border border-hairline bg-surface surface-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-surface-elevated/60 px-5 py-3">
          <div className="font-mono text-xs font-bold text-fg-primary">{b.bookingCode}</div>
          <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-semibold", meta?.badgeClass)}>
            {meta?.label ?? b.status}
          </span>
        </div>
        <div className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-fg-primary">{b.serviceName}</h3>
              <div className="flex items-center gap-1.5 text-xs text-fg-secondary">
                <Car className="h-3.5 w-3.5 text-heritage-bright" />
                {b.carBrand} {b.carModel} ({b.carType})
              </div>
            </div>
            <div className="text-right">
              <div className="font-display text-lg font-bold text-fg-primary">
                {formatCurrency(b.servicePrice, currencySymbol, currencyCode)}
              </div>
              <div className="text-[10px] font-semibold text-fg-muted uppercase">{b.paymentStatus}</div>
            </div>
          </div>

          <div className="text-xs text-fg-muted">
            {formatDateDisplay(b.bookingDate)} &bull; {b.timeSlotLabel}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-hairline pt-4">
            <Link
              href={`/track?code=${encodeURIComponent(b.bookingCode)}&mobile=${encodeURIComponent(b.mobile)}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-input px-3.5 py-2 text-xs font-semibold text-fg-primary hover:border-heritage"
            >
              <Search className="h-3.5 w-3.5 text-heritage-bright" />
              Track Status
            </Link>
            <Link
              href={rebookHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-semibold text-accent-text hover:brightness-105"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Rebook
            </Link>
            {canCancel && (
              <button
                type="button"
                onClick={() => setCancelTarget(b)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2 text-xs font-semibold text-danger-fg"
              >
                <XCircle className="h-3.5 w-3.5" />
                Cancel
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-8">
      <div className="pahadi-jewel-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-banner-border p-6 elevated-shadow sm:p-8">
        <div>
          <div className="text-[11px] font-bold tracking-[0.22em] text-banner-gold uppercase">
            Member Portal
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-banner-fg sm:text-3xl">
            Your Car Care Dashboard
          </h1>
          <p className="mt-1 text-sm text-banner-fg-secondary">
            Track live bay progress, download invoices, or book your next snow-foam wash.
          </p>
        </div>
        <Link href="/book" className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold">
          <Plus className="h-4 w-4" />
          Book New Wash
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">Total Bookings</div>
          <div className="mt-1 font-display text-3xl font-bold text-fg-primary">{stats.totalBookings}</div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">Upcoming</div>
          <div className="mt-1 font-display text-3xl font-bold text-accent-text">{stats.upcomingCount}</div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">Completed</div>
          <div className="mt-1 font-display text-3xl font-bold text-success-fg">{stats.completedCount}</div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">Unpaid Invoices</div>
          <div className="mt-1 font-display text-3xl font-bold text-warning-fg">{stats.unpaidInvoices}</div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-fg-primary">
          <CalendarCheck className="h-5 w-5 text-accent-text" />
          Upcoming Bookings ({upcoming.length})
        </h2>
        {upcoming.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface p-8 text-center text-sm text-fg-muted">
            No upcoming bookings yet. Ready for a fresh shine?
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">{upcoming.map(renderCard)}</div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-fg-primary">
          Booking History ({past.length})
        </h2>
        {past.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface p-8 text-center text-sm text-fg-muted">
            Past bookings will appear here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">{past.map(renderCard)}</div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel This Booking?"
        message={`Are you sure you want to cancel ${cancelTarget?.bookingCode} (${cancelTarget?.serviceName})? You can always rebook later.`}
        confirmLabel="Yes, Cancel Booking"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
