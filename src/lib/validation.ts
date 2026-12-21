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

const mobileSchema = z
  .string()
  .trim()
  .refine(
    (v) => {
      const digits = v.replace(/[^\d]/g, "");
      return digits.length >= 10 && digits.length <= 15;
    },
    { message: "Please enter a valid 10–15 digit mobile number" }
  );

const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long");

export const carTypeEnum = z.enum(["HATCHBACK", "SEDAN", "SUV", "LUXURY"]);

export const bookingStatusEnum = z.enum([
  "PENDING",
  "CONFIRMED",
  "VEHICLE_RECEIVED",
  "WASHING_IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
]);

export const paymentMethodEnum = z.enum(["CASH", "UPI", "CARD", "BANK_TRANSFER"]);
export const paymentStatusEnum = z.enum(["PENDING", "COMPLETED", "FAILED", "REFUNDED"]);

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

// ============================================================
// Auth Schemas
// ============================================================

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your email address or mobile number").max(120),
  password: z.string().min(1, "Enter your password").max(128),
  rememberMe: z.boolean().optional().default(false),
});

// Keep backward compatibility
export const adminLoginSchema = z.object({
  email: z.string().trim().min(3, "Enter your email address or mobile number"),
  password: z.string().min(1, "Enter your password").max(128),
  rememberMe: z.boolean().optional().default(false),
});

export const registerCustomerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(80),
    email: z.string().trim().email("Enter a valid email address").max(120),
    mobile: mobileSchema,
    password: strongPasswordSchema,
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms and conditions" }),
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(120),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, "Invalid reset token"),
    password: strongPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  mobile: mobileSchema.optional().or(z.literal("")),
  address: z.string().trim().max(240).optional(),
  vehicleNotes: z.string().trim().max(400).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "New passwords do not match",
  });

// ============================================================
// Bookings
// ============================================================

export const createBookingSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name").max(80),
  mobile: mobileSchema,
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
  initialStatus: z.enum(["PENDING", "CONFIRMED"]).optional(),
  website: z.string().optional().default(""),
});

export const updateBookingSchema = z.object({
  customerName: z.string().trim().min(2).max(80).optional(),
  mobile: mobileSchema.optional(),
  carBrand: z.string().trim().min(2).max(50).optional(),
  carModel: z.string().trim().min(1).max(60).optional(),
  carType: carTypeEnum.optional(),
  serviceId: z.string().trim().min(1).optional(),
  bookingDate: z.string().trim().regex(dateRegex).optional(),
  timeSlotId: z.string().trim().min(1).optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  staffNotes: z.string().trim().max(800).nullable().optional(),
  beforePhotoUrl: safeUrlSchema.nullable().optional(),
  afterPhotoUrl: safeUrlSchema.nullable().optional(),
  status: bookingStatusEnum.optional(),
  statusNote: z.string().trim().max(240).optional(),
  cancelReason: z.string().trim().max(240).nullable().optional(),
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

export const assignStaffSchema = z.object({
  staffUserId: z.string().trim().min(1, "Select a staff member"),
  roleInJob: z.string().trim().min(2).max(60).optional().default("Lead Detailer"),
  notes: z.string().trim().max(300).optional(),
});

// ============================================================
// Staff, Roles & Customers
// ============================================================

export const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  mobile: mobileSchema,
  password: strongPasswordSchema,
  title: z.string().trim().min(2).max(80).default("Detailing Specialist"),
  department: z.string().trim().min(2).max(80).default("Detailing Bay"),
  salary: z.coerce.number().int().min(0).max(10000000).nullable().optional(),
  roleIds: z.array(z.string().min(1)).min(1, "Assign at least one role"),
  permissionOverrides: z
    .array(
      z.object({
        permissionKey: z.string().min(3),
        effect: z.enum(["ALLOW", "DENY"]),
      })
    )
    .optional()
    .default([]),
  isActive: z.boolean().optional().default(true),
  dashboardType: z.enum(["ADMIN", "STAFF"]).optional(),
});

export const updateStaffSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  mobile: mobileSchema.optional(),
  title: z.string().trim().min(2).max(80).optional(),
  department: z.string().trim().min(2).max(80).optional(),
  salary: z.coerce.number().int().min(0).max(10000000).nullable().optional(),
  bio: z.string().trim().max(400).nullable().optional(),
  isAvailable: z.boolean().optional(),
  isActive: z.boolean().optional(),
  isBlocked: z.boolean().optional(),
  blockReason: z.string().trim().max(240).nullable().optional(),
  roleIds: z.array(z.string().min(1)).optional(),
  permissionOverrides: z
    .array(
      z.object({
        permissionKey: z.string().min(3),
        effect: z.enum(["ALLOW", "DENY"]),
      })
    )
    .optional(),
  resetPassword: strongPasswordSchema.optional(),
});

export const roleSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(240).default(""),
  dashboardType: z.enum(["ADMIN", "STAFF", "CUSTOMER"]).default("STAFF"),
  permissionKeys: z.array(z.string().min(3)).default([]),
});

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  mobile: mobileSchema,
  email: z.string().trim().email().optional().or(z.literal("")),
  address: z.string().trim().max(240).optional(),
  vehicleNotes: z.string().trim().max(400).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const updateCustomerSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  mobile: mobileSchema.optional(),
  email: z.string().trim().email().nullable().optional().or(z.literal("")),
  address: z.string().trim().max(240).nullable().optional(),
  vehicleNotes: z.string().trim().max(400).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  isBlocked: z.boolean().optional(),
  blockReason: z.string().trim().max(240).nullable().optional(),
});

// ============================================================
// Billing & Notifications
// ============================================================

export const recordPaymentSchema = z.object({
  amount: z.coerce.number().int().min(1).max(10000000),
  method: paymentMethodEnum,
  status: paymentStatusEnum.default("COMPLETED"),
  referenceNo: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(240).optional(),
});

export const announcementSchema = z.object({
  targetRole: z.enum(["ADMIN", "STAFF", "CUSTOMER", "ALL"]),
  title: z.string().trim().min(3).max(100),
  message: z.string().trim().min(5).max(500),
  channel: z.enum(["IN_APP", "EMAIL", "WHATSAPP"]).default("IN_APP"),
});

// ============================================================
// Catalog, Slots, Gallery, Testimonials, FAQs, CMS, Settings
// ============================================================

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

export const faqItemSchema = z.object({
  question: z.string().trim().min(5).max(240),
  answer: z.string().trim().min(5).max(1200),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const cmsUpdateSchema = z.object({
  brandName: z.string().trim().min(2).max(80).optional(),
  brandTagline: z.string().trim().min(2).max(140).optional(),
  logoUrl: safeUrlSchema.nullable().optional(),
  heroEyebrow: z.string().trim().max(120).nullable().optional(),
  heroTitleLine1: z.string().trim().min(2).max(80).optional(),
  heroTitleLine2: z.string().trim().min(1).max(80).optional(),
  heroSubtitle: z.string().trim().min(2).max(140).optional(),
  heroDescription: z.string().trim().min(10).max(400).optional(),
  heroPrimaryCtaLabel: z.string().trim().min(2).max(40).optional(),
  heroPrimaryCtaHref: safeUrlSchema.optional(),
  heroSecondaryCtaLabel: z.string().trim().min(2).max(40).optional(),
  heroSecondaryCtaHref: z.string().trim().max(160).optional(),
  heroImageUrl: safeUrlSchema.optional(),
  heroVideoUrl: safeUrlSchema.nullable().optional(),
  aboutEyebrow: z.string().trim().min(2).max(80).optional(),
  aboutTitle: z.string().trim().min(4).max(140).optional(),
  aboutDescription: z.string().trim().min(10).max(800).optional(),
  aboutImageUrl: safeUrlSchema.optional(),
  aboutHighlights: z.array(z.string().trim().min(2).max(140)).max(8).optional(),
  aboutStats: z
    .array(
      z.object({
        value: z.string().trim().min(1).max(20),
        label: z.string().trim().min(1).max(40),
        tone: z.enum(["accent", "brass", "heritage", "indigo"]).optional(),
      })
    )
    .max(8)
    .optional(),
  whyChooseEyebrow: z.string().trim().min(2).max(80).optional(),
  whyChooseTitle: z.string().trim().min(4).max(140).optional(),
  whyChooseDescription: z.string().trim().min(4).max(300).optional(),
  whyChooseItems: z
    .array(
      z.object({
        icon: z.string().trim().min(1).max(30),
        title: z.string().trim().min(2).max(60),
        description: z.string().trim().min(6).max(260),
      })
    )
    .max(8)
    .optional(),
  navLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(30),
        href: z.string().trim().min(1).max(160),
      })
    )
    .max(8)
    .optional(),
  footerDescription: z.string().trim().min(5).max(360).optional(),
  footerCopyright: z.string().trim().max(160).nullable().optional(),
  seoTitle: z.string().trim().min(5).max(120).optional(),
  seoDescription: z.string().trim().min(10).max(260).optional(),
  seoKeywords: z.string().trim().max(400).optional(),
  ogImageUrl: safeUrlSchema.optional(),
  sections: z
    .array(
      z.object({
        key: z.string().min(2).max(40),
        isEnabled: z.boolean(),
        sortOrder: z.coerce.number().int().min(0).max(100),
      })
    )
    .optional(),
});

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  brandTagline: z.string().trim().min(2).max(140),
  logoUrl: safeUrlSchema.nullable().optional(),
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
  seoKeywords: z.string().trim().max(400).optional(),
  heroVideoUrl: safeUrlSchema.nullable().optional(),
  taxEnabled: z.boolean().optional(),
  taxLabel: z.string().trim().min(1).max(20).optional(),
  taxRatePercent: z.coerce.number().min(0).max(50).optional(),
  invoicePrefix: z.string().trim().min(1).max(12).optional(),
  invoiceTerms: z.string().trim().max(400).optional(),
  defaultBayCapacity: z.coerce.number().int().min(1).max(20).optional(),
  emailNotificationsEnabled: z.boolean().optional(),
  whatsappNotificationsEnabled: z.boolean().optional(),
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
