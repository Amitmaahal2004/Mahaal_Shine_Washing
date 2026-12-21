import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CarType } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, symbol = "₹", code = "INR"): string {
  const locale = code === "INR" ? "en-IN" : "en-US";
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? Math.round(amount) : 0);
  return `${symbol}${formatted}`;
}

export function getServicePriceForCarType(
  service: {
    priceHatchback: number;
    priceSedan: number;
    priceSuv: number;
    priceLuxury: number;
  },
  carType: CarType | string
): number {
  switch (carType) {
    case "HATCHBACK":
      return service.priceHatchback;
    case "SEDAN":
      return service.priceSedan;
    case "SUV":
      return service.priceSuv;
    case "LUXURY":
      return service.priceLuxury;
    default:
      return service.priceSedan;
  }
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (rem === 0) return hrs === 1 ? "1 hr" : `${hrs} hrs`;
  return `${hrs} hr ${rem} min`;
}

export function normalizeMobile(input: string): string {
  return input.replace(/[^\d]/g, "");
}

export function getCanonicalMobile(input: string): string {
  const digits = normalizeMobile(input);
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function getMobileLookupVariants(input: string): string[] {
  const raw = normalizeMobile(input);
  if (!raw) return [];
  const canonical = getCanonicalMobile(raw);
  const variants = new Set<string>([raw, canonical]);
  if (canonical.length === 10) {
    variants.add(`91${canonical}`);
    variants.add(`0${canonical}`);
  }
  return Array.from(variants);
}

export function isValidMobile(input: string): boolean {
  const digits = normalizeMobile(input);
  return digits.length >= 10 && digits.length <= 15;
}

export function getTodayDateString(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export function formatDateDisplay(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return dateStr;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function generateBookingCode(dateStr?: string): string {
  const compact = (dateStr ?? getTodayDateString()).replaceAll("-", "").slice(2, 6);
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const bytes = new Uint8Array(4);
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
    for (let i = 0; i < 4; i++) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 4; i++) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `MS-${compact}-${suffix}`;
}

export function parseHighlights(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    }
    return [];
  } catch {
    return [];
  }
}

export function sanitizeWhatsappNumber(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export function buildWhatsAppBookingUrl(params: {
  whatsappNumber: string;
  bookingCode: string;
  customerName: string;
  carBrand: string;
  carModel: string;
  carType: string;
  serviceName: string;
  bookingDate: string;
  timeSlotLabel: string;
  priceFormatted: string;
}): string {
  const num = sanitizeWhatsappNumber(params.whatsappNumber);
  const message = [
    `*Mahaal SYNDICATE — Booking Confirmation*`,
    ``,
    `Booking ID: *${params.bookingCode}*`,
    `Name: ${params.customerName}`,
    `Vehicle: ${params.carBrand} ${params.carModel} (${params.carType})`,
    `Service: ${params.serviceName}`,
    `Date: ${formatDateDisplay(params.bookingDate)}`,
    `Time Slot: ${params.timeSlotLabel}`,
    `Estimated Total: ${params.priceFormatted}`,
    ``,
    `Please confirm my detailing bay. Thank you!`,
  ].join("\n");
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppGeneralUrl(whatsappNumber: string, text?: string): string {
  const num = sanitizeWhatsappNumber(whatsappNumber);
  const message =
    text ?? "Hi Mahaal SYNDICATE, I'd like to enquire about your detailing services and bay availability.";
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export function csvEscape(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  // Guard against spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replaceAll('"', '""')}"`;
  }
  return safe;
}

export function getYoutubeEmbedUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v && /^[\w-]{6,20}$/.test(v)) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.startsWith("/embed/")) return rawUrl;
    }
    if (u.hostname === "youtu.be") {
      const id = u.pathname.slice(1);
      if (id && /^[\w-]{6,20}$/.test(id)) return `https://www.youtube.com/embed/${id}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function getCarTypeLabel(value: string): string {
  switch (value) {
    case "HATCHBACK":
      return "Hatchback";
    case "SEDAN":
      return "Sedan";
    case "SUV":
      return "SUV";
    case "LUXURY":
      return "Luxury";
    default:
      return value;
  }
}
