import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Droplets, ShieldCheck, Clock, MapPin } from "lucide-react";

interface HeroSectionProps {
  heroVideoUrl?: string | null;
  businessHours: string;
}

const STUDIO_PILLARS = [
  { icon: Droplets, label: "RO-Filtered Bays", detail: "Spot-free mineral-pure rinse" },
  { icon: ShieldCheck, label: "pH-Neutral Chemistry", detail: "Safe for PPF, matte & ceramic" },
  { icon: Clock, label: "Live Slot Tracking", detail: "Real-time wash bay status" },
  { icon: MapPin, label: "Controlled Studio", detail: "Calibrated LED inspection" },
];

export function HeroSection({ heroVideoUrl, businessHours }: HeroSectionProps) {
  return (
    <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-[#101114] pt-24">
      {/* Background media */}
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
            src="/images/hero-sedan.jpg"
            alt="Jet-black luxury sports sedan inside Maahal SYNDICATE detailing bay"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_42%]"
          />
        )}
        {/* Disciplined directional scrim for guaranteed typography contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101114] via-[#101114]/75 to-[#101114]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/20 to-[#101114]/60" />
      </div>

      {/* Main Hero Copy */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-16 pb-14 sm:px-8 lg:pt-24 lg:pb-20">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.26em] text-[#C5CBD3] uppercase">
            <span className="h-px w-8 bg-[#1677FF]" />
            <span>Maahal SYNDICATE • {businessHours}</span>
          </div>

          <h1 className="font-display text-5xl font-bold tracking-[-0.03em] text-white sm:text-6xl lg:text-[72px] lg:leading-[1.03]">
            Your Car Deserves
            <br />
            the Best.
          </h1>

          <p className="mt-5 font-display text-lg font-medium text-[#C5CBD3] sm:text-2xl">
            Premium Car Wash &amp; Detailing Services.
          </p>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#8F98A6] sm:text-base">
            From contactless snow-foam washes to surgical paint correction and 9H ceramic
            armour — reserve your dedicated detailing bay online in under 30 seconds.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/book"
              className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#1677FF] px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF]"
            >
              <CalendarCheck className="h-4 w-4" />
              Book Your Wash
            </Link>
            <a
              href="#services"
              className="inline-flex items-center justify-center gap-2.5 rounded-lg border border-[#C5CBD3]/30 bg-[#101114]/60 px-7 py-4 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-[#1C2027]"
            >
              Explore Services
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom studio specification rail */}
      <div className="relative z-10 border-t border-[#2A303A] bg-[#101114]/90">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-[#2A303A] sm:px-8 lg:grid-cols-4">
          {STUDIO_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-3.5 px-4 py-5 sm:px-6">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2A303A] bg-[#1C2027]">
                  <Icon className="h-4 w-4 text-[#1677FF]" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white sm:text-sm">
                    {item.label}
                  </div>
                  <div className="truncate text-[11px] text-[#8F98A6]">{item.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
