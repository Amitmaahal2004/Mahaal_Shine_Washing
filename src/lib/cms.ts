import { prisma } from "./prisma";

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface AboutStatItem {
  value: string;
  label: string;
  tone?: "accent" | "brass" | "heritage" | "indigo";
}

export interface WhyChooseItem {
  icon: string;
  title: string;
  description: string;
}

export interface WebsiteSectionItem {
  key: string;
  label: string;
  isEnabled: boolean;
  sortOrder: number;
}

export const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { href: "/#services", label: "Services" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/track", label: "Track Booking" },
  { href: "/#contact", label: "Contact" },
];

export const DEFAULT_ABOUT_HIGHLIGHTS: string[] = [
  "Temperature-controlled dust-free coating bays",
  "Calibrated daylight LED paint inspection",
  "Strict two-bucket scratch-free wash protocol",
  "Transparent pricing across Hatchback, Sedan, SUV & Luxury",
];

export const DEFAULT_ABOUT_STATS: AboutStatItem[] = [
  { value: "4,800+", label: "Vehicles Detailed", tone: "accent" },
  { value: "4.9 / 5", label: "Owner Rating", tone: "brass" },
  { value: "100%", label: "RO-Filtered Water", tone: "heritage" },
  { value: "9H", label: "Certified Ceramic", tone: "indigo" },
];

export const DEFAULT_WHY_CHOOSE: WhyChooseItem[] = [
  {
    icon: "sparkles",
    title: "Professional Cleaning",
    description:
      "Multi-stage RO-water pre-rinse, dual-bucket microfiber contact washing, and zero-swirl drying inside enclosed bays.",
  },
  {
    icon: "flask",
    title: "Premium Products",
    description:
      "Only pH-neutral shampoos, iron decomposers, breathable leather conditioners, and certified 9H SiO2 nano-coatings.",
  },
  {
    icon: "users",
    title: "Experienced Staff",
    description:
      "Trained detailing technicians experienced with soft Japanese clear coats, German lacquer, PPF wraps, and exotic cabins.",
  },
  {
    icon: "badge",
    title: "Affordable Pricing",
    description:
      "Fair, published vehicle-tier rates with zero surprise add-ons. Calculate your exact quote before stepping into the bay.",
  },
  {
    icon: "shield",
    title: "Customer Satisfaction",
    description:
      "Final LED paint walkthrough before handover and live digital booking tracking so you stay informed at every stage.",
  },
];

export const DEFAULT_SECTIONS: WebsiteSectionItem[] = [
  { key: "hero", label: "Hero Banner", isEnabled: true, sortOrder: 1 },
  { key: "about", label: "About Studio", isEnabled: true, sortOrder: 2 },
  { key: "services", label: "Services Menu", isEnabled: true, sortOrder: 3 },
  { key: "pricing", label: "Pricing & Calculator", isEnabled: true, sortOrder: 4 },
  { key: "why_choose", label: "Why Choose Us", isEnabled: true, sortOrder: 5 },
  { key: "how_it_works", label: "How It Works", isEnabled: true, sortOrder: 6 },
  { key: "reviews", label: "Customer Reviews", isEnabled: true, sortOrder: 7 },
  { key: "gallery", label: "Before & After Gallery", isEnabled: true, sortOrder: 8 },
  { key: "faq", label: "Frequently Asked Questions", isEnabled: true, sortOrder: 9 },
  { key: "contact", label: "Location & Contact", isEnabled: true, sortOrder: 10 },
];

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && (!Array.isArray(parsed) || parsed.length === 0)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export async function getWebsiteSections(): Promise<WebsiteSectionItem[]> {
  try {
    const rows = await prisma.websiteSection.findMany({
      orderBy: [{ sortOrder: "asc" }],
    });
    if (rows.length === 0) return DEFAULT_SECTIONS;
    return rows.map((r) => ({
      key: r.key,
      label: r.label,
      isEnabled: r.isEnabled,
      sortOrder: r.sortOrder,
    }));
  } catch {
    return DEFAULT_SECTIONS;
  }
}
