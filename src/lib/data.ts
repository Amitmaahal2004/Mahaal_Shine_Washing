import { prisma } from "./prisma";
import { parseHighlights } from "./format";
import {
  DEFAULT_ABOUT_HIGHLIGHTS,
  DEFAULT_ABOUT_STATS,
  DEFAULT_NAV_LINKS,
  DEFAULT_WHY_CHOOSE,
  safeJsonParse,
  type AboutStatItem,
  type NavLinkItem,
  type WhyChooseItem,
} from "./cms";

export interface PublicSiteSettings {
  id: number;
  brandName: string;
  brandTagline: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  phone: string;
  whatsappNumber: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  cityStatePin: string;
  mapsEmbedUrl: string;
  mapsLinkUrl: string;
  businessHours: string;
  currencyCode: string;
  currencySymbol: string;
  instagramUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  ogImageUrl: string;
  heroVideoUrl: string | null;
  heroImageUrl: string;
  heroEyebrow: string | null;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroDescription: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutImageUrl: string;
  aboutHighlights: string[];
  aboutStats: AboutStatItem[];
  whyChooseEyebrow: string;
  whyChooseTitle: string;
  whyChooseDescription: string;
  whyChooseItems: WhyChooseItem[];
  navLinks: NavLinkItem[];
  footerDescription: string;
  footerCopyright: string | null;
  taxEnabled: boolean;
  taxLabel: string;
  taxRatePercent: number;
  invoicePrefix: string;
  invoiceTerms: string;
  defaultBayCapacity: number;
  emailNotificationsEnabled: boolean;
  whatsappNotificationsEnabled: boolean;
}

export const FALLBACK_SETTINGS: PublicSiteSettings = {
  id: 1,
  brandName: "Mahaal SYNDICATE",
  brandTagline: "Precision Automotive Detailing Studio",
  logoUrl: null,
  faviconUrl: null,
  phone: "+91 6230602387",
  whatsappNumber: "916230602387",
  email: "concierge@Mahaalsyndicate.com",
  addressLine1: "Unit 14, Obsidian Trade Park, 100 Feet Road",
  addressLine2: "Indiranagar, Bengaluru",
  cityStatePin: "Karnataka 560038",
  mapsEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=77.6300%2C12.9640%2C77.6520%2C12.9820&layer=mapnik&marker=12.9716%2C77.6412",
  mapsLinkUrl: "https://maps.google.com/?q=100+Feet+Road+Indiranagar+Bengaluru",
  businessHours: "Mon – Sun: 08:30 AM – 08:30 PM",
  currencyCode: "INR",
  currencySymbol: "₹",
  instagramUrl: "https://instagram.com/Mahaalsyndicate",
  youtubeUrl: "https://youtube.com/@Mahaalsyndicate",
  facebookUrl: "https://facebook.com/Mahaalsyndicate",
  seoTitle: "Mahaal SYNDICATE — Premium Car Wash & Automotive Detailing Studio",
  seoDescription:
    "Precision car wash, deep interior detailing, paint correction, and ceramic coating studio. Book your detailing bay online in seconds.",
  seoKeywords: "car wash, automotive detailing, ceramic coating, paint correction, snow foam wash",
  ogImageUrl: "/images/hero-sedan.jpg",
  heroVideoUrl: null,
  heroImageUrl: "/images/hero-sedan.jpg",
  heroEyebrow: null,
  heroTitleLine1: "Your Car Deserves",
  heroTitleLine2: "the Best.",
  heroSubtitle: "Himalayan Craft. Showroom Precision.",
  heroDescription:
    "From contactless snow-foam washes to surgical paint correction and 9H ceramic armour — reserve your dedicated detailing bay online in under 30 seconds.",
  heroPrimaryCtaLabel: "Book Your Wash",
  heroPrimaryCtaHref: "/book",
  heroSecondaryCtaLabel: "Explore Services",
  heroSecondaryCtaHref: "#services",
  aboutEyebrow: "About Maahal Syndicate",
  aboutTitle: "Built like a motorsport studio, powered by Pahadi pride.",
  aboutDescription:
    "Every surface on a modern vehicle—soft clear coat, perforated leather, anodized trim, carbon fiber, and PPF—demands dedicated chemistry and disciplined technique. Maahal SYNDICATE replaces rushed washes with repeatable studio craft.",
  aboutImageUrl: "/images/studio-wide.jpg",
  aboutHighlights: DEFAULT_ABOUT_HIGHLIGHTS,
  aboutStats: DEFAULT_ABOUT_STATS,
  whyChooseEyebrow: "Why Choose Us",
  whyChooseTitle: "Standards designed for discerning owners.",
  whyChooseDescription:
    "Five disciplined pillars behind every vehicle that rolls out under our overhead inspection lights.",
  whyChooseItems: DEFAULT_WHY_CHOOSE,
  navLinks: DEFAULT_NAV_LINKS,
  footerDescription:
    "Engineered wash processes, optical LED inspection bays, and bespoke paint protection crafted with unmistakable Himalayan pride.",
  footerCopyright: null,
  taxEnabled: true,
  taxLabel: "GST",
  taxRatePercent: 18,
  invoicePrefix: "INV",
  invoiceTerms: "Payment due upon vehicle inspection and handover at studio.",
  defaultBayCapacity: 2,
  emailNotificationsEnabled: false,
  whatsappNotificationsEnabled: true,
};

export async function getPublicSettings(): Promise<PublicSiteSettings> {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { id: 1 } });
    if (!row) return FALLBACK_SETTINGS;
    return {
      id: row.id,
      brandName: row.brandName,
      brandTagline: row.brandTagline,
      logoUrl: row.logoUrl,
      faviconUrl: row.faviconUrl,
      phone: row.phone,
      whatsappNumber: row.whatsappNumber,
      email: row.email,
      addressLine1: row.addressLine1,
      addressLine2: row.addressLine2,
      cityStatePin: row.cityStatePin,
      mapsEmbedUrl: row.mapsEmbedUrl,
      mapsLinkUrl: row.mapsLinkUrl,
      businessHours: row.businessHours,
      currencyCode: row.currencyCode,
      currencySymbol: row.currencySymbol,
      instagramUrl: row.instagramUrl,
      youtubeUrl: row.youtubeUrl,
      facebookUrl: row.facebookUrl,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      seoKeywords: row.seoKeywords,
      ogImageUrl: row.ogImageUrl || "/images/hero-sedan.jpg",
      heroVideoUrl: row.heroVideoUrl,
      heroImageUrl: row.heroImageUrl || "/images/hero-sedan.jpg",
      heroEyebrow: row.heroEyebrow,
      heroTitleLine1: row.heroTitleLine1,
      heroTitleLine2: row.heroTitleLine2,
      heroSubtitle: row.heroSubtitle,
      heroDescription: row.heroDescription,
      heroPrimaryCtaLabel: row.heroPrimaryCtaLabel,
      heroPrimaryCtaHref: row.heroPrimaryCtaHref,
      heroSecondaryCtaLabel: row.heroSecondaryCtaLabel,
      heroSecondaryCtaHref: row.heroSecondaryCtaHref,
      aboutEyebrow: row.aboutEyebrow,
      aboutTitle: row.aboutTitle,
      aboutDescription: row.aboutDescription,
      aboutImageUrl: row.aboutImageUrl || "/images/studio-wide.jpg",
      aboutHighlights: safeJsonParse<string[]>(row.aboutHighlightsJson, DEFAULT_ABOUT_HIGHLIGHTS),
      aboutStats: safeJsonParse<AboutStatItem[]>(row.aboutStatsJson, DEFAULT_ABOUT_STATS),
      whyChooseEyebrow: row.whyChooseEyebrow,
      whyChooseTitle: row.whyChooseTitle,
      whyChooseDescription: row.whyChooseDescription,
      whyChooseItems: safeJsonParse<WhyChooseItem[]>(row.whyChooseJson, DEFAULT_WHY_CHOOSE),
      navLinks: safeJsonParse<NavLinkItem[]>(row.navLinksJson, DEFAULT_NAV_LINKS),
      footerDescription: row.footerDescription,
      footerCopyright: row.footerCopyright,
      taxEnabled: row.taxEnabled,
      taxLabel: row.taxLabel,
      taxRatePercent: row.taxRatePercent,
      invoicePrefix: row.invoicePrefix,
      invoiceTerms: row.invoiceTerms,
      defaultBayCapacity: row.defaultBayCapacity,
      emailNotificationsEnabled: row.emailNotificationsEnabled,
      whatsappNotificationsEnabled: row.whatsappNotificationsEnabled,
    };
  } catch {
    return FALLBACK_SETTINGS;
  }
}

export async function getActiveServices() {
  const rows = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return rows.map((s) => ({
    ...s,
    highlightsList: parseHighlights(s.highlights),
  }));
}

export async function getServiceBySlug(slug: string) {
  const row = await prisma.service.findUnique({
    where: { slug },
  });
  if (!row || !row.isActive) return null;
  return {
    ...row,
    highlightsList: parseHighlights(row.highlights),
  };
}

export async function getActiveGalleryItems() {
  return prisma.galleryItem.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getActiveTestimonials() {
  return prisma.testimonial.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getActiveFaqs() {
  return prisma.faqItem.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }],
  });
}

export async function getActiveTimeSlots() {
  return prisma.timeSlot.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { startTime: "asc" }],
  });
}

export async function getSlotAvailability(date: string) {
  const [slots, blocked, activeBookings] = await Promise.all([
    prisma.timeSlot.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { startTime: "asc" }],
    }),
    prisma.blockedDate.findUnique({ where: { date } }),
    prisma.booking.groupBy({
      by: ["timeSlotId"],
      where: {
        bookingDate: date,
        status: { not: "CANCELLED" },
      },
      _count: { _all: true },
    }),
  ]);

  if (blocked) {
    return {
      date,
      isBlocked: true,
      blockedReason: blocked.reason,
      slots: slots.map((slot) => ({
        id: slot.id,
        label: slot.label,
        startTime: slot.startTime,
        endTime: slot.endTime,
        capacity: slot.capacity,
        bookedCount: 0,
        remaining: 0,
        available: false,
      })),
    };
  }

  const countMap = new Map(activeBookings.map((b) => [b.timeSlotId, b._count._all]));

  const nowParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const y = nowParts.find((p) => p.type === "year")?.value ?? "";
  const m = nowParts.find((p) => p.type === "month")?.value ?? "";
  const d = nowParts.find((p) => p.type === "day")?.value ?? "";
  const hh = nowParts.find((p) => p.type === "hour")?.value ?? "00";
  const mm = nowParts.find((p) => p.type === "minute")?.value ?? "00";
  const todayIst = `${y}-${m}-${d}`;
  const nowMinutes = Number(hh) * 60 + Number(mm);

  return {
    date,
    isBlocked: false,
    blockedReason: null,
    slots: slots.map((slot) => {
      const bookedCount = countMap.get(slot.id) ?? 0;
      const remaining = Math.max(0, slot.capacity - bookedCount);
      const [sh, sm] = slot.startTime.split(":").map(Number);
      const slotMinutes = sh * 60 + sm;
      const isPastDate = date < todayIst;
      const isPastToday = date === todayIst && slotMinutes <= nowMinutes + 15;
      const available = remaining > 0 && !isPastDate && !isPastToday;
      return {
        id: slot.id,
        label: slot.label,
        startTime: slot.startTime,
        endTime: slot.endTime,
        capacity: slot.capacity,
        bookedCount,
        remaining,
        available,
        isPast: isPastDate || isPastToday,
      };
    }),
  };
}
