import { z } from "zod";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^\d{2}:\d{2}$/;

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return !val.startsWith("//");
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL or local path starting with /" }
  );

export const carTypeEnum = z.enum(["HATCHBACK", "SEDAN", "SUV", "LUXURY"]);

export const bookingStatusEnum = z.enum([
  "PENDING",
  "CONFIRMED",
  "VEHICLE_RECEIVED",
  "WASHING_IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
]);

export const serviceCategoryEnum = z.enum([
  "WASH",
  "INTERIOR",
  "DETAILING",
  "PROTECTION",
]);

export const galleryCategoryEnum = z.enum([
  "BEFORE_AFTER",
  "DETAILING",
  "STUDIO",
  "VIDEO",
]);

export const galleryMediaTypeEnum = z.enum(["IMAGE", "BEFORE_AFTER", "VIDEO"]);

export const createBookingSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name").max(80),
  mobile: z
    .string()
    .trim()
    .refine(
      (v) => {
        const digits = v.replace(/[^\d]/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: "Please enter a valid 10–15 digit mobile number" }
    ),
  carBrand: z.string().trim().min(2, "Please enter your car brand").max(50),
  carModel: z.string().trim().min(1, "Please enter your car model").max(60),
  carType: carTypeEnum,
  serviceId: z.string().trim().min(1, "Please select a washing service"),
  bookingDate: z
    .string()
    .trim()
    .regex(dateRegex, "Please select a valid date (YYYY-MM-DD)"),
  timeSlotId: z.string().trim().min(1, "Please select an available time slot"),
  notes: z.string().trim().max(500).optional().default(""),
  // Honeypot anti-spam field — bots fill this, humans leave it blank
  website: z.string().optional().default(""),
});

export const updateBookingSchema = z.object({
  customerName: z.string().trim().min(2).max(80).optional(),
  mobile: z
    .string()
    .trim()
    .refine((v) => v.replace(/[^\d]/g, "").length >= 10 && v.replace(/[^\d]/g, "").length <= 15, {
      message: "Invalid mobile number",
    })
    .optional(),
  carBrand: z.string().trim().min(2).max(50).optional(),
  carModel: z.string().trim().min(1).max(60).optional(),
  carType: carTypeEnum.optional(),
  serviceId: z.string().trim().min(1).optional(),
  bookingDate: z.string().trim().regex(dateRegex).optional(),
  timeSlotId: z.string().trim().min(1).optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  status: bookingStatusEnum.optional(),
});

export const trackBookingSchema = z.object({
  bookingCode: z.string().trim().min(4, "Enter your Booking ID").max(32),
  mobile: z
    .string()
    .trim()
    .refine((v) => v.replace(/[^\d]/g, "").length >= 10, {
      message: "Enter your registered mobile number",
    }),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
    .optional(),
  shortDescription: z.string().trim().min(8).max(180),
  description: z.string().trim().min(10).max(2000),
  category: serviceCategoryEnum,
  imageUrl: safeUrlSchema.refine((v) => v.length > 0, "Image URL is required"),
  durationMinutes: z.coerce.number().int().min(15).max(2880),
  highlights: z.array(z.string().trim().min(2).max(120)).max(12).default([]),
  priceHatchback: z.coerce.number().int().min(1).max(1000000),
  priceSedan: z.coerce.number().int().min(1).max(1000000),
  priceSuv: z.coerce.number().int().min(1).max(1000000),
  priceLuxury: z.coerce.number().int().min(1).max(1000000),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const timeSlotSchema = z.object({
  label: z.string().trim().min(3).max(40),
  startTime: z.string().trim().regex(timeRegex, "Use HH:MM 24h format"),
  endTime: z.string().trim().regex(timeRegex, "Use HH:MM 24h format"),
  capacity: z.coerce.number().int().min(1).max(20),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const blockedDateSchema = z.object({
  date: z.string().trim().regex(dateRegex, "Use YYYY-MM-DD format"),
  reason: z.string().trim().min(2).max(120).default("Studio Maintenance"),
});

export const galleryItemSchema = z.object({
  title: z.string().trim().min(2).max(100),
  caption: z.string().trim().max(300).nullable().optional(),
  category: galleryCategoryEnum,
  mediaType: galleryMediaTypeEnum,
  imageUrl: safeUrlSchema.refine((v) => v.length > 0, "Primary image URL is required"),
  afterImageUrl: safeUrlSchema.nullable().optional(),
  videoUrl: safeUrlSchema.nullable().optional(),
  vehicleLabel: z.string().trim().max(80).nullable().optional(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const testimonialSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  vehicle: z.string().trim().min(2).max(80),
  serviceName: z.string().trim().max(80).nullable().optional(),
  rating: z.coerce.number().int().min(1).max(5),
  quote: z.string().trim().min(10).max(600),
  isFeatured: z.boolean().default(true),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  brandTagline: z.string().trim().min(2).max(140),
  phone: z.string().trim().min(7).max(30),
  whatsappNumber: z
    .string()
    .trim()
    .refine((v) => v.replace(/[^\d]/g, "").length >= 10, "Enter valid WhatsApp number with country code"),
  email: z.string().trim().email(),
  addressLine1: z.string().trim().min(3).max(160),
  addressLine2: z.string().trim().max(160).default(""),
  cityStatePin: z.string().trim().min(2).max(120),
  mapsEmbedUrl: safeUrlSchema,
  mapsLinkUrl: safeUrlSchema,
  businessHours: z.string().trim().min(3).max(120),
  currencyCode: z.string().trim().min(3).max(6).toUpperCase(),
  currencySymbol: z.string().trim().min(1).max(5),
  instagramUrl: safeUrlSchema,
  youtubeUrl: safeUrlSchema,
  facebookUrl: safeUrlSchema,
  seoTitle: z.string().trim().min(5).max(120),
  seoDescription: z.string().trim().min(10).max(260),
  heroVideoUrl: safeUrlSchema.nullable().optional(),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
