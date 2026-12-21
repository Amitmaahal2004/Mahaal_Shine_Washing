import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Droplets, ShieldCheck, Clock, MapPin } from "lucide-react";
import { MountainSilhouette } from "./PahadiAccents";

interface HeroSectionProps {
  heroVideoUrl?: string | null;
  heroImageUrl?: string | null;
  heroEyebrow?: string | null;
  heroTitleLine1?: string;
  heroTitleLine2?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  heroPrimaryCtaLabel?: string;
  heroPrimaryCtaHref?: string;
  heroSecondaryCtaLabel?: string;
  heroSecondaryCtaHref?: string;
  businessHours: string;
}

const STUDIO_PILLARS = [
  {
    icon: Droplets,
    label: "RO-Filtered Bays",
    detail: "Spot-free glacial-pure rinse",
    iconClass: "text-banner-teal border-banner-teal/35 bg-banner-teal/12",
  },
  {
    icon: ShieldCheck,
    label: "pH-Neutral Chemistry",
    detail: "Safe for PPF, matte & ceramic",
    iconClass: "text-banner-accent border-banner-accent/35 bg-banner-accent/12",
  },
  {
    icon: Clock,
    label: "Live Slot Tracking",
    detail: "Real-time wash bay status",
    iconClass: "text-banner-gold border-banner-gold/35 bg-banner-gold/12",
  },
  {
    icon: MapPin,
    label: "Controlled Studio",
    detail: "Calibrated LED inspection",
    iconClass: "text-banner-teal border-banner-teal/35 bg-banner-teal/12",
  },
];

export function HeroSection({
  heroVideoUrl,
  heroImageUrl,
  heroEyebrow,
  heroTitleLine1 = "Your Car Deserves",
  heroTitleLine2 = "the Best.",
  heroSubtitle = "Himalayan Craft. Showroom Precision.",
  heroDescription = "From contactless snow-foam washes to surgical paint correction and 9H ceramic armour — reserve your dedicated detailing bay online in under 30 seconds.",
  heroPrimaryCtaLabel = "Book Your Wash",
  heroPrimaryCtaHref = "/book",
  heroSecondaryCtaLabel = "Explore Services",
  heroSecondaryCtaHref = "#services",
  businessHours,
}: HeroSectionProps) {
  return (
    <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-banner-bg pt-22 sm:pt-28">
      {/* Full-impact cinematic background media */}
      <div className="absolute inset-0">
        {heroVideoUrl && /\.(mp4|webm)$/i.test(heroVideoUrl) ? (
          <video
            src={heroVideoUrl}
            poster="/images/hero-sedan.jpg"
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <Image
            src={heroImageUrl || "/images/hero-sedan.jpg"}
            alt="Jet-black luxury sports sedan inside Maahal SYNDICATE detailing bay"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_42%]"
          />
        )}
        {/* Rich Himalayan twilight-teal scrim: preserves crisp car reflections & vivid energy */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, var(--hero-scrim-start) 0%, var(--hero-scrim-mid) 48%, var(--hero-scrim-end) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, var(--hero-scrim-bottom) 0%, transparent 45%, var(--hero-scrim-top) 100%)",
          }}
        />
        {/* Subtle Buransh & Kesar twilight aurora highlight */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 46% 38% at 14% 26%, rgba(212, 31, 72, 0.24), transparent 70%), radial-gradient(ellipse 40% 34% at 88% 18%, rgba(45, 212, 191, 0.20), transparent 70%)",
          }}
        />
      </div>

      {/* Main Hero Copy */}
      <div className="site-container relative z-10 pt-14 pb-10 sm:pt-20 sm:pb-14 lg:pt-28 lg:pb-16">
        <div className="max-w-3xl">
          <div className="mb-5 inline-flex max-w-full flex-wrap items-center gap-2.5 rounded-full border border-banner-border bg-banner-surface px-4 py-1.5 text-[10px] font-semibold tracking-[0.22em] text-banner-fg uppercase backdrop-blur-md sm:mb-6 sm:text-[11px] sm:tracking-[0.24em]">
            <span
              className="h-2 w-2 shrink-0 rotate-45"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, var(--brass-bright) 0%, var(--accent) 100%)",
              }}
            />
            <span>{heroEyebrow || `Maahal SYNDICATE • ${businessHours}`}</span>
          </div>

          <h1 className="font-display text-[clamp(2.35rem,5.8vw,5.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-hero-fg">
            {heroTitleLine1}
            <br />
            <span className="hero-gradient-text">{heroTitleLine2}</span>
          </h1>

          <p className="mt-5 font-display text-lg font-medium text-hero-fg-secondary sm:text-2xl xl:text-[26px]">
            {heroSubtitle}
          </p>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-hero-fg-muted sm:text-base xl:text-lg">
            {heroDescription}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center">
            <Link
              href={heroPrimaryCtaHref || "/book"}
              className="btn-pahadi inline-flex items-center justify-center gap-2.5 rounded-lg px-7 py-4 text-sm font-semibold"
            >
              <CalendarCheck className="h-4 w-4" />
              {heroPrimaryCtaLabel}
            </Link>
            <a
              href={heroSecondaryCtaHref || "#services"}
              className="inline-flex items-center justify-center gap-2.5 rounded-lg border px-7 py-4 text-sm font-semibold text-hero-fg backdrop-blur-md transition-colors hover:border-banner-gold hover:text-banner-gold"
              style={{
                backgroundColor: "var(--hero-secondary-bg)",
                borderColor: "var(--hero-secondary-border)",
              }}
            >
              {heroSecondaryCtaLabel}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Layered Himalayan peak silhouette framing the bottom studio rail */}
      <MountainSilhouette
        fill="var(--banner-bg)"
        height={64}
        className="relative z-10 -mb-px"
      />

      {/* Jewel Alpine Peacock bottom studio specification rail */}
      <div className="pahadi-jewel-panel relative z-10 border-t border-banner-border">
        <div className="site-container grid grid-cols-1 px-0! min-[480px]:grid-cols-2 lg:grid-cols-4">
          {STUDIO_PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={`flex items-center gap-3.5 border-banner-border px-5 py-4 sm:px-6 sm:py-5 ${
                  idx < 3 ? "border-b lg:border-b-0" : ""
                } ${idx === 2 ? "min-[480px]:border-b-0" : ""} ${
                  idx % 2 === 0 ? "min-[480px]:border-r" : "min-[480px]:border-r-0"
                } ${idx < 3 ? "lg:border-r" : "lg:border-r-0"}`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${item.iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-banner-fg sm:text-sm">
                    {item.label}
                  </div>
                  <div className="truncate text-[11px] text-banner-fg-muted">{item.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
