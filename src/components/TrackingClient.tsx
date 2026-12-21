"use client";

import { useState, useEffect } from "react";
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  Search,
  AlertCircle,
  XCircle,
  Car,
  Calendar,
  Clock,
} from "lucide-react";
import { BOOKING_STATUSES, STATUS_MAP } from "@/lib/constants";
import { cn, formatDateDisplay } from "@/lib/format";

interface TrackedBooking {
  bookingCode: string;
  customerName: string;
  carBrand: string;
  carModel: string;
  carType: string;
  serviceName: string;
  priceFormatted: string;
  bookingDate: string;
  timeSlotLabel: string;
  status: string;
  notes: string | null;
  updatedAt: string;
}

const PIPELINE = BOOKING_STATUSES.filter((s) => s.stepIndex >= 0);

export function TrackingClient({
  initialCode = "",
  initialMobile = "",
}: {
  initialCode?: string;
  initialMobile?: string;
}) {
  const [bookingCode, setBookingCode] = useState(initialCode);
  const [mobile, setMobile] = useState(initialMobile);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    booking: TrackedBooking;
    whatsappUrl: string;
  } | null>(null);

  const performLookup = async (code: string, mob: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingCode: code.trim(), mobile: mob.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Booking not found.");
        setResult(null);
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while tracking your booking.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialCode || !initialMobile) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingCode: initialCode.trim(),
            mobile: initialMobile.trim(),
          }),
        });
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error ?? "Booking not found.");
          setResult(null);
          return;
        }
        setResult(data);
      } catch {
        if (active) setError("Network error while tracking your booking.");
      }
    })();
    return () => {
      active = false;
    };
  }, [initialCode, initialMobile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(bookingCode, mobile);
  };

  const activeMeta = result ? STATUS_MAP[result.booking.status] : null;
  const activeStep = activeMeta?.stepIndex ?? -1;

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-hairline bg-surface p-5 surface-shadow sm:p-8"
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="track-code"
              className="mb-2 block text-xs font-medium text-fg-secondary"
            >
              Booking ID
            </label>
            <input
              id="track-code"
              type="text"
              required
              value={bookingCode}
              onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
              placeholder="e.g., MS-2612-C5M3"
              className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 font-mono text-sm uppercase text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <label
              htmlFor="track-mobile"
              className="mb-2 block text-xs font-medium text-fg-secondary"
            >
              Registered Mobile Number
            </label>
            <input
              id="track-mobile"
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="e.g., 9845022332"
              className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Track Status
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger-fg"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {result && (
        <div className="rounded-2xl border border-hairline bg-surface p-5 surface-shadow sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-6">
            <div>
              <div className="font-mono text-xs text-fg-muted">
                BOOKING #{result.booking.bookingCode}
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-fg-primary">
                {result.booking.serviceName}
              </h2>
              <p className="mt-1 text-sm text-fg-secondary">
                {result.booking.customerName} &bull; {result.booking.carBrand}{" "}
                {result.booking.carModel} ({result.booking.carType})
              </p>
            </div>
            {activeMeta && (
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold",
                  activeMeta.badgeClass
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", activeMeta.dotClass)} />
                {activeMeta.label}
              </span>
            )}
          </div>

          {/* Pipeline Stepper */}
          {result.booking.status === "CANCELLED" ? (
            <div className="my-8 flex items-center gap-3 rounded-xl border border-danger-border bg-danger-soft p-5 text-sm text-danger-fg">
              <XCircle className="h-5 w-5 shrink-0" />
              <span>
                This booking has been cancelled. Reach out on WhatsApp if you would like to reschedule.
              </span>
            </div>
          ) : (
            <div className="my-8">
              <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {PIPELINE.map((stage) => {
                  const completed = activeStep >= stage.stepIndex;
                  const current = activeStep === stage.stepIndex;
                  return (
                    <li
                      key={stage.value}
                      className={cn(
                        "rounded-xl border p-4 transition-colors",
                        current
                          ? "border-accent bg-accent-soft"
                          : completed
                          ? "border-success-border bg-success-soft"
                          : "border-hairline bg-surface-input"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2
                          className={cn(
                            "h-4 w-4 shrink-0",
                            current
                              ? "text-accent-text"
                              : completed
                              ? "text-success-fg"
                              : "text-hairline-strong"
                          )}
                        />
                        <span
                          className={cn(
                            "text-xs font-semibold",
                            completed ? "text-fg-primary" : "text-fg-muted"
                          )}
                        >
                          {stage.label}
                        </span>
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-fg-muted">
                        {stage.description}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 border-t border-hairline pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg border border-hairline bg-surface-input p-4">
              <Calendar className="h-4 w-4 shrink-0 text-accent-text" />
              <div>
                <div className="text-[11px] text-fg-muted">Date</div>
                <div className="text-sm font-medium text-fg-primary">
                  {formatDateDisplay(result.booking.bookingDate)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-hairline bg-surface-input p-4">
              <Clock className="h-4 w-4 shrink-0 text-accent-text" />
              <div>
                <div className="text-[11px] text-fg-muted">Time Slot</div>
                <div className="text-sm font-medium text-fg-primary">
                  {result.booking.timeSlotLabel}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-hairline bg-surface-input p-4">
              <Car className="h-4 w-4 shrink-0 text-accent-text" />
              <div>
                <div className="text-[11px] text-fg-muted">Total Estimate</div>
                <div className="font-display text-base font-bold text-fg-primary">
                  {result.booking.priceFormatted}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <a
              href={result.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-success-border bg-surface-elevated px-5 py-2.5 text-sm font-medium text-fg-primary transition-colors hover:border-success"
            >
              <MessageCircle className="h-4 w-4 text-success-fg" />
              Message Concierge on WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
