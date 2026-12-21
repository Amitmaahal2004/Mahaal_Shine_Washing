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

  // Quick date chips for next 7 days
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
        day: i === 0 ? "Today" : i === 1 ? "Tomorrow" : new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(d),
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
        // If slot filled up, refresh availability and bounce back to slot step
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
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#2A303A] bg-[#15181E] p-7 sm:p-10">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="mt-5 text-[11px] font-semibold tracking-[0.26em] text-emerald-400 uppercase">
            Booking Confirmed
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">
            Your detailing bay is reserved.
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#C5CBD3]">
            Save your Booking ID below to track live wash progress or share it directly
            with our concierge on WhatsApp.
          </p>

          <div className="mt-6 rounded-xl border border-[#1677FF]/40 bg-[#1677FF]/10 px-6 py-4">
            <div className="text-[10px] font-semibold tracking-[0.22em] text-[#66A8FF] uppercase">
              Unique Booking ID
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tracking-wider text-white sm:text-3xl">
              {booking.bookingCode}
            </div>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-[#2A303A] bg-[#101114] p-6 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[#8F98A6]">Customer</dt>
            <dd className="mt-0.5 font-medium text-white">{booking.customerName}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#8F98A6]">Mobile</dt>
            <dd className="mt-0.5 font-medium text-white">{booking.mobile}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#8F98A6]">Vehicle</dt>
            <dd className="mt-0.5 font-medium text-white">
              {booking.carBrand} {booking.carModel} ({booking.carType})
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#8F98A6]">Service</dt>
            <dd className="mt-0.5 font-medium text-white">{booking.serviceName}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#8F98A6]">Date</dt>
            <dd className="mt-0.5 font-medium text-white">
              {formatDateDisplay(booking.bookingDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#8F98A6]">Time Slot</dt>
            <dd className="mt-0.5 font-medium text-white">{booking.timeSlotLabel}</dd>
          </div>
          <div className="border-t border-[#2A303A] pt-3 sm:col-span-2 flex items-center justify-between">
            <dt className="text-xs font-medium text-[#C5CBD3] uppercase tracking-wider">
              Estimated Total (Pay at Studio)
            </dt>
            <dd className="font-display text-2xl font-bold text-white">
              {booking.priceFormatted}
            </dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
          >
            <MessageCircle className="h-4 w-4" />
            Send Details on WhatsApp
          </a>
          <Link
            href={`/track?code=${encodeURIComponent(booking.bookingCode)}&mobile=${encodeURIComponent(booking.mobile)}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF]"
          >
            <Search className="h-4 w-4" />
            Track Live Status
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-[#8F98A6]">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 hover:text-white"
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
            className="font-medium text-[#C5CBD3] hover:text-white"
          >
            Book another vehicle
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Main Form Card */}
      <div className="rounded-2xl border border-[#2A303A] bg-[#15181E] p-6 sm:p-8 lg:col-span-8">
        {/* Step Progress Bar */}
        <ol className="mb-8 grid grid-cols-6 gap-2 border-b border-[#2A303A] pb-6">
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
                      "flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                      done
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                        : current
                        ? "border-[#1677FF] bg-[#1677FF] text-white"
                        : "border-[#2A303A] bg-[#101114] text-[#8F98A6]"
                    )}
                  >
                    {done ? <Check className="h-4 w-4" /> : s.num}
                  </span>
                  <span
                    className={cn(
                      "hidden text-[11px] font-medium sm:block",
                      current ? "text-white" : done ? "text-[#C5CBD3]" : "text-[#8F98A6]"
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
            className="mb-6 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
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
              <h2 className="font-display text-2xl font-semibold text-white">
                Who should we reserve the bay for?
              </h2>
              <p className="mt-1 text-sm text-[#8F98A6]">
                We&apos;ll link your Booking ID and live tracking updates to this mobile number.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-name"
                  className="mb-2 block text-xs font-medium text-[#C5CBD3]"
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
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-3 text-sm text-white placeholder-[#8F98A6]/60 focus:border-[#1677FF] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="booking-mobile"
                  className="mb-2 block text-xs font-medium text-[#C5CBD3]"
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
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-3 text-sm text-white placeholder-[#8F98A6]/60 focus:border-[#1677FF] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Vehicle Details */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-white">
                Select your vehicle type &amp; model.
              </h2>
              <p className="mt-1 text-sm text-[#8F98A6]">
                Pricing adjusts accurately to your chassis tier.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {CAR_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setCarType(type.value)}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-4 text-left transition-colors",
                    carType === type.value
                      ? "border-[#1677FF] bg-[#1677FF]/12 text-white"
                      : "border-[#2A303A] bg-[#101114] text-[#C5CBD3] hover:border-[#C5CBD3]/40"
                  )}
                >
                  <Car
                    className={cn(
                      "h-5 w-5",
                      carType === type.value ? "text-[#1677FF]" : "text-[#8F98A6]"
                    )}
                  />
                  <span className="mt-3 font-display text-sm font-semibold text-white">
                    {type.label}
                  </span>
                  <span className="mt-0.5 text-[11px] leading-snug text-[#8F98A6]">
                    {type.subtitle}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-brand"
                  className="mb-2 block text-xs font-medium text-[#C5CBD3]"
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
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-3 text-sm text-white placeholder-[#8F98A6]/60 focus:border-[#1677FF] focus:outline-none"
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
                  className="mb-2 block text-xs font-medium text-[#C5CBD3]"
                >
                  Car Model *
                </label>
                <input
                  id="booking-model"
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="e.g., M340i, Panamera, Creta"
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-3 text-sm text-white placeholder-[#8F98A6]/60 focus:border-[#1677FF] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Service Selection */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-white">
                Choose your washing or detailing service.
              </h2>
              <p className="mt-1 text-sm text-[#8F98A6]">
                Showing live pricing for <span className="font-semibold text-white">{carType}</span> vehicles.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                        ? "border-[#1677FF] bg-[#1677FF]/12"
                        : "border-[#2A303A] bg-[#101114] hover:border-[#C5CBD3]/40"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-display text-base font-semibold text-white">
                        {svc.name}
                      </span>
                      <span className="shrink-0 font-display text-base font-bold text-white">
                        {formatCurrency(price, currencySymbol, currencyCode)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#8F98A6]">
                      {svc.shortDescription}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-[#C5CBD3]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#1677FF]" />
                        {formatDuration(svc.durationMinutes)}
                      </span>
                      {selected && (
                        <span className="font-semibold text-[#1677FF]">Selected</span>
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
              <h2 className="font-display text-2xl font-semibold text-white">
                Pick your preferred booking date.
              </h2>
              <p className="mt-1 text-sm text-[#8F98A6]">
                Availability updates instantly as you switch dates.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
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
                        ? "border-[#1677FF] bg-[#1677FF] text-white"
                        : "border-[#2A303A] bg-[#101114] text-[#C5CBD3] hover:border-[#C5CBD3]/40"
                    )}
                  >
                    <span className="text-[10px] font-medium uppercase tracking-wider opacity-80">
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
                className="mb-2 block text-xs font-medium text-[#C5CBD3]"
              >
                Or select a later date
              </label>
              <input
                id="booking-date"
                type="date"
                min={today}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full max-w-xs rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-3 text-sm text-white focus:border-[#1677FF] focus:outline-none"
              />
            </div>

            {isBlocked && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                Studio is closed on {formatDateDisplay(bookingDate)} ({blockedReason ?? "Maintenance"}). Please choose another date.
              </div>
            )}
          </div>
        )}

        {/* Step 5: Available Time Slot */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  Choose an available time slot.
                </h2>
                <p className="mt-1 text-sm text-[#8F98A6]">
                  Live bay capacity for{" "}
                  <span className="font-medium text-white">
                    {formatDateDisplay(bookingDate)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => fetchAvailability(bookingDate)}
                className="shrink-0 rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-1.5 text-xs font-medium text-[#C5CBD3] hover:border-[#1677FF] hover:text-white"
              >
                Refresh
              </button>
            </div>

            {slotsLoading ? (
              <div className="flex items-center justify-center py-12 text-sm text-[#C5CBD3]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#1677FF]" />
                Checking live bay availability...
              </div>
            ) : isBlocked ? (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
                Studio is closed on this date ({blockedReason}). Please go back and select another date.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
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
                          ? "cursor-not-allowed border-[#2A303A]/60 bg-[#101114]/50 opacity-50"
                          : active
                          ? "border-[#1677FF] bg-[#1677FF]/15 text-white"
                          : "border-[#2A303A] bg-[#101114] text-[#C5CBD3] hover:border-[#1677FF]/60"
                      )}
                    >
                      <span className="font-display text-lg font-semibold text-white">
                        {slot.label}
                      </span>
                      <span className="mt-1 text-xs">
                        {!slot.available ? (
                          <span className="text-rose-400">
                            {slot.isPast ? "Time passed" : "Fully booked"}
                          </span>
                        ) : (
                          <span className="text-emerald-400">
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
              <h2 className="font-display text-2xl font-semibold text-white">
                Review &amp; confirm booking.
              </h2>
              <p className="mt-1 text-sm text-[#8F98A6]">
                Add any special notes (existing PPF, matte paint, pet hair, stain spots) before confirming.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#2A303A] bg-[#101114] p-5 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs text-[#8F98A6]">Customer</div>
                <div className="mt-0.5 font-medium text-white">{customerName}</div>
                <div className="text-xs text-[#C5CBD3]">{mobile}</div>
              </div>
              <div>
                <div className="text-xs text-[#8F98A6]">Vehicle</div>
                <div className="mt-0.5 font-medium text-white">
                  {carBrand} {carModel}
                </div>
                <div className="text-xs text-[#C5CBD3]">{carType}</div>
              </div>
              <div>
                <div className="text-xs text-[#8F98A6]">Service</div>
                <div className="mt-0.5 font-medium text-white">
                  {selectedService?.name}
                </div>
                <div className="text-xs text-[#C5CBD3]">
                  Est. {formatDuration(selectedService?.durationMinutes ?? 60)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#8F98A6]">Schedule</div>
                <div className="mt-0.5 font-medium text-white">
                  {formatDateDisplay(bookingDate)}
                </div>
                <div className="text-xs text-[#C5CBD3]">
                  {selectedSlot?.label ?? "Selected slot"}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-notes"
                className="mb-2 block text-xs font-medium text-[#C5CBD3]"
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
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-3 text-sm text-white placeholder-[#8F98A6]/60 focus:border-[#1677FF] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="mt-10 flex items-center justify-between border-t border-[#2A303A] pt-6">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setStep((s) => Math.max(1, s - 1));
            }}
            disabled={step === 1 || submitting}
            className="inline-flex items-center gap-2 rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-2.5 text-sm font-medium text-[#C5CBD3] transition-colors hover:border-[#C5CBD3]/40 hover:text-white disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {step < 6 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF]"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF] disabled:opacity-60"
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

      {/* Live Summary Sidebar */}
      <aside className="lg:col-span-4">
        <div className="sticky top-28 rounded-2xl border border-[#2A303A] bg-[#1C2027] p-6">
          <div className="text-[11px] font-semibold tracking-[0.2em] text-[#1677FF] uppercase">
            Live Booking Summary
          </div>
          <div className="mt-4 space-y-3 border-b border-[#2A303A] pb-5 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-[#8F98A6]">Vehicle Tier</span>
              <span className="font-medium text-white">{carType}</span>
            </div>
            {(carBrand || carModel) && (
              <div className="flex justify-between gap-3">
                <span className="text-[#8F98A6]">Vehicle</span>
                <span className="text-right font-medium text-white">
                  {carBrand} {carModel}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <span className="text-[#8F98A6]">Service</span>
              <span className="text-right font-medium text-white">
                {selectedService?.name ?? "—"}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#8F98A6]">Date</span>
              <span className="text-right font-medium text-white">
                {formatDateDisplay(bookingDate)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#8F98A6]">Time Slot</span>
              <span className="font-medium text-white">
                {selectedSlot?.label ?? "Not selected"}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-xs font-medium tracking-wider text-[#C5CBD3] uppercase">
              Estimated Total
            </span>
            <span className="font-display text-3xl font-bold text-white">
              {formatCurrency(estimatedPrice, currencySymbol, currencyCode)}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[#8F98A6]">
            No advance payment needed. Pay safely at the studio after inspecting your vehicle.
          </p>
        </div>
      </aside>
    </div>
  );
}
