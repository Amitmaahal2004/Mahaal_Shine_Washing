"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  MessageCircle,
  Printer,
  Search,
  Sparkles,
  User,
  AlertCircle,
} from "lucide-react";
import {
  CAR_TYPES,
  POPULAR_CAR_BRANDS,
  type CarType,
} from "@/lib/constants";
import {
  cn,
  formatCurrency,
  formatDateDisplay,
  formatDuration,
  getServicePriceForCarType,
  getTodayDateString,
  isValidMobile,
} from "@/lib/format";
import type { ServiceViewItem } from "./ServicesSection";

interface SlotItem {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  remaining: number;
  available: boolean;
  isPast?: boolean;
}

interface BookingConfirmation {
  bookingCode: string;
  customerName: string;
  mobile: string;
  carBrand: string;
  carModel: string;
  carType: string;
  serviceName: string;
  servicePrice: number;
  priceFormatted: string;
  bookingDate: string;
  timeSlotLabel: string;
  status: string;
  notes: string | null;
}

const STEPS = [
  { num: 1, title: "Your Details", icon: User },
  { num: 2, title: "Vehicle", icon: Car },
  { num: 3, title: "Service", icon: Sparkles },
  { num: 4, title: "Date", icon: Calendar },
  { num: 5, title: "Time Slot", icon: Clock },
  { num: 6, title: "Confirm", icon: CheckCircle2 },
];

export function BookingWizard({
  services,
  currencySymbol,
  currencyCode,
  initialServiceSlug,
  initialVehicle,
}: {
  services: ServiceViewItem[];
  currencySymbol: string;
  currencyCode: string;
  initialServiceSlug?: string;
  initialVehicle?: string;
}) {
  const defaultVehicle: CarType =
    initialVehicle &&
    ["HATCHBACK", "SEDAN", "SUV", "LUXURY"].includes(initialVehicle.toUpperCase())
      ? (initialVehicle.toUpperCase() as CarType)
      : "SEDAN";

  const defaultService =
    services.find((s) => s.slug === initialServiceSlug) ??
    services.find((s) => s.slug === "foam-wash") ??
    services[0];

  const today = useMemo(() => getTodayDateString(), []);

  const [step, setStep] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [carType, setCarType] = useState<CarType>(defaultVehicle);
  const [carBrand, setCarBrand] = useState("");
  const [carModel, setCarModel] = useState("");
  const [serviceId, setServiceId] = useState(defaultService?.id ?? "");
  const [bookingDate, setBookingDate] = useState(today);
  const [timeSlotId, setTimeSlotId] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockedReason, setBlockedReason] = useState<string | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    booking: BookingConfirmation;
    whatsappUrl: string;
  } | null>(null);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) ?? null,
    [services, serviceId]
  );

  const selectedSlot = useMemo(
    () => slots.find((s) => s.id === timeSlotId) ?? null,
    [slots, timeSlotId]
  );

  const estimatedPrice = useMemo(
    () => (selectedService ? getServicePriceForCarType(selectedService, carType) : 0),
    [selectedService, carType]
  );

  const quickDates = useMemo(() => {
    const arr: Array<{ value: string; day: string; dateNum: string; month: string }> = [];
    const base = new Date(today + "T00:00:00");
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const dayNum = String(d.getDate()).padStart(2, "0");
      const val = `${y}-${m}-${dayNum}`;
      arr.push({
        value: val,
        day:
          i === 0
            ? "Today"
            : i === 1
            ? "Tomorrow"
            : new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(d),
        dateNum: String(d.getDate()),
        month: new Intl.DateTimeFormat("en-IN", { month: "short" }).format(d),
      });
    }
    return arr;
  }, [today]);

  const fetchAvailability = useCallback(async (date: string) => {
    setSlotsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/availability?date=${encodeURIComponent(date)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to check availability.");
        setSlots([]);
        return;
      }
      setIsBlocked(Boolean(data.isBlocked));
      setBlockedReason(data.blockedReason ?? null);
      setSlots(data.slots ?? []);
      setTimeSlotId((prev) => {
        const stillValid = (data.slots ?? []).find(
          (s: SlotItem) => s.id === prev && s.available
        );
        return stillValid ? prev : "";
      });
    } catch {
      setError("Network error while checking bay availability.");
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const res = await fetch(`/api/availability?date=${encodeURIComponent(bookingDate)}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error ?? "Unable to check availability.");
          setSlots([]);
          return;
        }
        setIsBlocked(Boolean(data.isBlocked));
        setBlockedReason(data.blockedReason ?? null);
        setSlots(data.slots ?? []);
        setTimeSlotId((prev) => {
          const stillValid = (data.slots ?? []).find(
            (s: SlotItem) => s.id === prev && s.available
          );
          return stillValid ? prev : "";
        });
      } catch {
        if (active) setError("Network error while checking bay availability.");
      } finally {
        if (active) setSlotsLoading(false);
      }
    };
    setTimeout(() => {
      if (active) setSlotsLoading(true);
    }, 0);
    void run();
    return () => {
      active = false;
    };
  }, [bookingDate]);

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (customerName.trim().length < 2) return "Please enter your full name.";
      if (!isValidMobile(mobile)) return "Please enter a valid 10–15 digit mobile number.";
    }
    if (targetStep === 2) {
      if (!carBrand.trim()) return "Please select or enter your car brand.";
      if (!carModel.trim()) return "Please enter your car model.";
    }
    if (targetStep === 3) {
      if (!serviceId) return "Please choose a washing or detailing service.";
    }
    if (targetStep === 4) {
      if (!bookingDate || bookingDate < today) return "Please select today or a future date.";
      if (isBlocked) return `Studio is closed on this date (${blockedReason ?? "Holiday"}).`;
    }
    if (targetStep === 5) {
      if (!timeSlotId) return "Please pick an available time slot.";
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(6, s + 1));
  };

  const handleSubmit = async () => {
    for (let s = 1; s <= 5; s++) {
      const err = validateStep(s);
      if (err) {
        setError(err);
        setStep(s);
        return;
      }
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          mobile: mobile.trim(),
          carBrand: carBrand.trim(),
          carModel: carModel.trim(),
          carType,
          serviceId,
          bookingDate,
          timeSlotId,
          notes: notes.trim(),
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Booking could not be confirmed.");
        if (res.status === 409 && /slot/i.test(data.error ?? "")) {
          await fetchAvailability(bookingDate);
          setStep(5);
        }
        return;
      }
      if (data.booking) {
        setConfirmation({
          booking: data.booking,
          whatsappUrl: data.whatsappUrl,
        });
      }
    } catch {
      setError("Network error. Please verify your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const { booking, whatsappUrl } = confirmation;
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-hairline bg-surface p-6 surface-shadow sm:p-10">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-success-border bg-success-soft text-success-fg">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="mt-5 text-[11px] font-semibold tracking-[0.26em] text-success-fg uppercase">
            Booking Confirmed
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold text-fg-primary sm:text-3xl">
            Your detailing bay is reserved.
          </h2>
          <p className="mt-2 max-w-md text-sm text-fg-secondary">
            Save your Booking ID below to track live wash progress or share it directly
            with our concierge on WhatsApp.
          </p>

          <div className="mt-6 rounded-xl border border-accent-border bg-accent-soft px-6 py-4">
            <div className="text-[10px] font-semibold tracking-[0.22em] text-accent-text uppercase">
              Unique Booking ID
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tracking-wider text-fg-primary sm:text-3xl">
              {booking.bookingCode}
            </div>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-hairline bg-surface-input p-5 text-sm sm:grid-cols-2 sm:p-6">
          <div>
            <dt className="text-xs text-fg-muted">Customer</dt>
            <dd className="mt-0.5 font-medium text-fg-primary">{booking.customerName}</dd>
          </div>
          <div>
            <dt className="text-xs text-fg-muted">Mobile</dt>
            <dd className="mt-0.5 font-medium text-fg-primary">{booking.mobile}</dd>
          </div>
          <div>
            <dt className="text-xs text-fg-muted">Vehicle</dt>
            <dd className="mt-0.5 font-medium text-fg-primary">
              {booking.carBrand} {booking.carModel} ({booking.carType})
            </dd>
          </div>
          <div>
            <dt className="text-xs text-fg-muted">Service</dt>
            <dd className="mt-0.5 font-medium text-fg-primary">{booking.serviceName}</dd>
          </div>
          <div>
            <dt className="text-xs text-fg-muted">Date</dt>
            <dd className="mt-0.5 font-medium text-fg-primary">
              {formatDateDisplay(booking.bookingDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-fg-muted">Time Slot</dt>
            <dd className="mt-0.5 font-medium text-fg-primary">{booking.timeSlotLabel}</dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 sm:col-span-2">
            <dt className="text-xs font-medium tracking-wider text-fg-secondary uppercase">
              Estimated Total (Pay at Studio)
            </dt>
            <dd className="font-display text-2xl font-bold text-fg-primary">
              {booking.priceFormatted}
            </dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-success px-5 py-3.5 text-sm font-semibold text-on-success transition-colors hover:bg-success-hover"
          >
            <MessageCircle className="h-4 w-4" />
            Send Details on WhatsApp
          </a>
          <Link
            href={`/track?code=${encodeURIComponent(booking.bookingCode)}&mobile=${encodeURIComponent(booking.mobile)}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            <Search className="h-4 w-4" />
            Track Live Status
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-fg-muted">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 hover:text-fg-primary"
          >
            <Printer className="h-3.5 w-3.5" />
            Print summary
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmation(null);
              setStep(1);
              setTimeSlotId("");
              setNotes("");
            }}
            className="font-medium text-fg-secondary hover:text-fg-primary"
          >
            Book another vehicle
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Main Form Card */}
      <div className="rounded-2xl border border-hairline bg-surface p-5 surface-shadow sm:p-8 lg:col-span-8">
        {/* Step Progress Bar */}
        <ol className="mb-8 grid grid-cols-6 gap-1.5 border-b border-hairline pb-6 sm:gap-2">
          {STEPS.map((s) => {
            const done = step > s.num;
            const current = step === s.num;
            return (
              <li key={s.num}>
                <button
                  type="button"
                  onClick={() => {
                    if (s.num < step) {
                      setError(null);
                      setStep(s.num);
                    }
                  }}
                  disabled={s.num > step}
                  className={cn(
                    "flex w-full flex-col items-center gap-1.5 text-center transition-colors",
                    s.num < step ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition-colors sm:h-9 sm:w-9",
                      done
                        ? "border-success-border bg-success-soft text-success-fg"
                        : current
                        ? "border-accent bg-accent text-on-accent"
                        : "border-hairline bg-surface-input text-fg-muted"
                    )}
                  >
                    {done ? <Check className="h-4 w-4" /> : s.num}
                  </span>
                  <span
                    className={cn(
                      "hidden text-[11px] font-medium md:block",
                      current ? "text-fg-primary" : done ? "text-fg-secondary" : "text-fg-muted"
                    )}
                  >
                    {s.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger-fg"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Hidden honeypot anti-spam field */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        {/* Step 1: Customer Details */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-fg-primary sm:text-2xl">
                Who should we reserve the bay for?
              </h2>
              <p className="mt-1 text-sm text-fg-muted">
                We&apos;ll link your Booking ID and live tracking updates to this mobile number.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-name"
                  className="mb-2 block text-xs font-medium text-fg-secondary"
                >
                  Customer Name *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Rohan Deshmukh"
                  autoComplete="name"
                  className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="booking-mobile"
                  className="mb-2 block text-xs font-medium text-fg-secondary"
                >
                  Mobile Number *
                </label>
                <input
                  id="booking-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g., 98450 12345"
                  autoComplete="tel"
                  className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Vehicle Details */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-fg-primary sm:text-2xl">
                Select your vehicle type &amp; model.
              </h2>
              <p className="mt-1 text-sm text-fg-muted">
                Pricing adjusts accurately to your chassis tier.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-4">
              {CAR_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setCarType(type.value)}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-4 text-left transition-colors",
                    carType === type.value
                      ? "border-accent bg-accent-soft text-fg-primary"
                      : "border-hairline bg-surface-input text-fg-secondary hover:border-hairline-strong"
                  )}
                >
                  <Car
                    className={cn(
                      "h-5 w-5",
                      carType === type.value ? "text-accent-text" : "text-fg-muted"
                    )}
                  />
                  <span className="mt-3 font-display text-sm font-semibold text-fg-primary">
                    {type.label}
                  </span>
                  <span className="mt-0.5 text-[11px] leading-snug text-fg-muted">
                    {type.subtitle}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-brand"
                  className="mb-2 block text-xs font-medium text-fg-secondary"
                >
                  Car Brand *
                </label>
                <input
                  id="booking-brand"
                  type="text"
                  list="car-brand-suggestions"
                  value={carBrand}
                  onChange={(e) => setCarBrand(e.target.value)}
                  placeholder="e.g., BMW, Porsche, Hyundai"
                  className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
                />
                <datalist id="car-brand-suggestions">
                  {POPULAR_CAR_BRANDS.map((brand) => (
                    <option key={brand} value={brand} />
                  ))}
                </datalist>
              </div>
              <div>
                <label
                  htmlFor="booking-model"
                  className="mb-2 block text-xs font-medium text-fg-secondary"
                >
                  Car Model *
                </label>
                <input
                  id="booking-model"
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="e.g., M340i, Panamera, Creta"
                  className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Service Selection */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-fg-primary sm:text-2xl">
                Choose your washing or detailing service.
              </h2>
              <p className="mt-1 text-sm text-fg-muted">
                Showing live pricing for{" "}
                <span className="font-semibold text-fg-primary">{carType}</span> vehicles.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {services.map((svc) => {
                const selected = svc.id === serviceId;
                const price = getServicePriceForCarType(svc, carType);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setServiceId(svc.id)}
                    className={cn(
                      "flex flex-col justify-between rounded-xl border p-4 text-left transition-colors",
                      selected
                        ? "border-accent bg-accent-soft"
                        : "border-hairline bg-surface-input hover:border-hairline-strong"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-display text-base font-semibold text-fg-primary">
                        {svc.name}
                      </span>
                      <span className="shrink-0 font-display text-base font-bold text-fg-primary">
                        {formatCurrency(price, currencySymbol, currencyCode)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">
                      {svc.shortDescription}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-fg-secondary">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-accent-text" />
                        {formatDuration(svc.durationMinutes)}
                      </span>
                      {selected && (
                        <span className="font-semibold text-accent-text">Selected</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 4: Date Selection */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-fg-primary sm:text-2xl">
                Pick your preferred booking date.
              </h2>
              <p className="mt-1 text-sm text-fg-muted">
                Availability updates instantly as you switch dates.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 min-[420px]:grid-cols-4 sm:grid-cols-7">
              {quickDates.map((d) => {
                const active = bookingDate === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setBookingDate(d.value)}
                    className={cn(
                      "flex flex-col items-center rounded-xl border px-2 py-3 transition-colors",
                      active
                        ? "border-accent bg-accent text-on-accent"
                        : "border-hairline bg-surface-input text-fg-secondary hover:border-hairline-strong"
                    )}
                  >
                    <span className="text-[10px] font-medium tracking-wider uppercase opacity-80">
                      {d.day}
                    </span>
                    <span className="mt-1 font-display text-xl font-bold">{d.dateNum}</span>
                    <span className="text-[10px] opacity-80">{d.month}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="booking-date"
                className="mb-2 block text-xs font-medium text-fg-secondary"
              >
                Or select a later date
              </label>
              <input
                id="booking-date"
                type="date"
                min={today}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full max-w-xs rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary focus:border-accent focus:outline-none"
              />
            </div>

            {isBlocked && (
              <div className="rounded-lg border border-warning-border bg-warning-soft px-4 py-3 text-sm text-warning-fg">
                Studio is closed on {formatDateDisplay(bookingDate)} ({blockedReason ?? "Maintenance"}). Please choose another date.
              </div>
            )}
          </div>
        )}

        {/* Step 5: Available Time Slot */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-fg-primary sm:text-2xl">
                  Choose an available time slot.
                </h2>
                <p className="mt-1 text-sm text-fg-muted">
                  Live bay capacity for{" "}
                  <span className="font-medium text-fg-primary">
                    {formatDateDisplay(bookingDate)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => fetchAvailability(bookingDate)}
                className="shrink-0 rounded-lg border border-hairline bg-surface-input px-3 py-1.5 text-xs font-medium text-fg-secondary transition-colors hover:border-accent hover:text-fg-primary"
              >
                Refresh
              </button>
            </div>

            {slotsLoading ? (
              <div className="flex items-center justify-center py-12 text-sm text-fg-secondary">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-accent-text" />
                Checking live bay availability...
              </div>
            ) : isBlocked ? (
              <div className="rounded-lg border border-warning-border bg-warning-soft p-5 text-sm text-warning-fg">
                Studio is closed on this date ({blockedReason}). Please go back and select another date.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 min-[460px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {slots.map((slot) => {
                  const active = timeSlotId === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setTimeSlotId(slot.id)}
                      className={cn(
                        "flex flex-col items-start rounded-xl border p-4 text-left transition-colors",
                        !slot.available
                          ? "cursor-not-allowed border-hairline/70 bg-surface-input/50 opacity-55"
                          : active
                          ? "border-accent bg-accent-soft-strong text-fg-primary"
                          : "border-hairline bg-surface-input text-fg-secondary hover:border-accent"
                      )}
                    >
                      <span className="font-display text-lg font-semibold text-fg-primary">
                        {slot.label}
                      </span>
                      <span className="mt-1 text-xs">
                        {!slot.available ? (
                          <span className="text-danger-fg">
                            {slot.isPast ? "Time passed" : "Fully booked"}
                          </span>
                        ) : (
                          <span className="text-success-fg">
                            {slot.remaining} {slot.remaining === 1 ? "bay" : "bays"} available
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 6: Review & Confirm */}
        {step === 6 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-fg-primary sm:text-2xl">
                Review &amp; confirm booking.
              </h2>
              <p className="mt-1 text-sm text-fg-muted">
                Add any special notes (existing PPF, matte paint, pet hair, stain spots) before confirming.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-hairline bg-surface-input p-5 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs text-fg-muted">Customer</div>
                <div className="mt-0.5 font-medium text-fg-primary">{customerName}</div>
                <div className="text-xs text-fg-secondary">{mobile}</div>
              </div>
              <div>
                <div className="text-xs text-fg-muted">Vehicle</div>
                <div className="mt-0.5 font-medium text-fg-primary">
                  {carBrand} {carModel}
                </div>
                <div className="text-xs text-fg-secondary">{carType}</div>
              </div>
              <div>
                <div className="text-xs text-fg-muted">Service</div>
                <div className="mt-0.5 font-medium text-fg-primary">
                  {selectedService?.name}
                </div>
                <div className="text-xs text-fg-secondary">
                  Est. {formatDuration(selectedService?.durationMinutes ?? 60)}
                </div>
              </div>
              <div>
                <div className="text-xs text-fg-muted">Schedule</div>
                <div className="mt-0.5 font-medium text-fg-primary">
                  {formatDateDisplay(bookingDate)}
                </div>
                <div className="text-xs text-fg-secondary">
                  {selectedSlot?.label ?? "Selected slot"}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-notes"
                className="mb-2 block text-xs font-medium text-fg-secondary"
              >
                Additional Instructions (Optional)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Ceramic-coated vehicle, please avoid harsh degreasers or focus on rear bumper tar spots."
                className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="mt-10 flex items-center justify-between gap-3 border-t border-hairline pt-6">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setStep((s) => Math.max(1, s - 1));
            }}
            disabled={step === 1 || submitting}
            className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface-input px-4 py-2.5 text-sm font-medium text-fg-secondary transition-colors hover:border-hairline-strong hover:text-fg-primary disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {step < 6 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold sm:px-7"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Confirming...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Booking
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Live Jewel Summary Sidebar */}
      <aside className="lg:col-span-4">
        <div className="pahadi-jewel-panel sticky top-28 overflow-hidden rounded-2xl border border-banner-border elevated-shadow">
          <div className="pahadi-trim-bar w-full" aria-hidden="true" />
          <div className="p-5 sm:p-6">
            <div className="text-[11px] font-bold tracking-[0.2em] text-banner-gold uppercase">
              Live Booking Summary
            </div>
            <div className="mt-4 space-y-3 border-b border-banner-border pb-5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-banner-fg-muted">Vehicle Tier</span>
                <span className="font-medium text-banner-fg">{carType}</span>
              </div>
              {(carBrand || carModel) && (
                <div className="flex justify-between gap-3">
                  <span className="text-banner-fg-muted">Vehicle</span>
                  <span className="text-right font-medium text-banner-fg">
                    {carBrand} {carModel}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <span className="text-banner-fg-muted">Service</span>
                <span className="text-right font-medium text-banner-fg">
                  {selectedService?.name ?? "—"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-banner-fg-muted">Date</span>
                <span className="text-right font-medium text-banner-fg">
                  {formatDateDisplay(bookingDate)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-banner-fg-muted">Time Slot</span>
                <span className="font-medium text-banner-fg">
                  {selectedSlot?.label ?? "Not selected"}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between gap-3">
              <span className="text-xs font-medium tracking-wider text-banner-fg-secondary uppercase">
                Estimated Total
              </span>
              <span className="font-display text-3xl font-bold text-banner-gold">
                {formatCurrency(estimatedPrice, currencySymbol, currencyCode)}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-banner-fg-muted">
              No advance payment needed. Pay safely at the studio after inspecting your vehicle.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
