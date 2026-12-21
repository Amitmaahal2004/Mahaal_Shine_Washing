import Link from "next/link";
import { Mail, MapPin, Phone, Clock, ShieldCheck, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { KulluBand, MountainSilhouette } from "./PahadiAccents";
import type { PublicSiteSettings } from "@/lib/data";

interface FooterService {
  slug: string;
  name: string;
}

export function SiteFooter({
  settings,
  services,
}: {
  settings: PublicSiteSettings;
  services: FooterService[];
}) {
  const cleanTel = settings.phone.replace(/[^\d+]/g, "");
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-bg-primary pb-24 lg:pb-0">
      {/* Himalayan ridge transition into the jewel-toned footer */}
      <MountainSilhouette fill="var(--banner-bg)" height={68} className="-mb-px" />
      <KulluBand height={12} idSuffix="footer" />

      <div className="pahadi-jewel-panel">
        <div className="site-container py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
            <div className="sm:col-span-2 lg:col-span-1">
              <BrandLogo inverted />
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-banner-fg-muted">
                {settings.footerDescription ||
                  `${settings.brandTagline}. Engineered wash processes, optical LED inspection bays, and bespoke paint protection crafted with unmistakable Himalayan pride.`}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center rounded-md border border-banner-border bg-banner-surface px-3 text-xs font-medium text-banner-fg-secondary transition-colors hover:border-banner-gold hover:text-banner-gold"
                  >
                    Instagram
                  </a>
                )}
                {settings.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center rounded-md border border-banner-border bg-banner-surface px-3 text-xs font-medium text-banner-fg-secondary transition-colors hover:border-banner-gold hover:text-banner-gold"
                  >
                    YouTube
                  </a>
                )}
                {settings.facebookUrl && (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center rounded-md border border-banner-border bg-banner-surface px-3 text-xs font-medium text-banner-fg-secondary transition-colors hover:border-banner-gold hover:text-banner-gold"
                  >
                    Facebook
                  </a>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-[0.2em] text-banner-gold uppercase">
                Quick Links
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-banner-fg-muted">
                <li>
                  <Link href="/#about" className="transition-colors hover:text-banner-fg">
                    About Studio
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="transition-colors hover:text-banner-fg">
                    All Services
                  </Link>
                </li>
                <li>
                  <Link href="/#pricing" className="transition-colors hover:text-banner-fg">
                    Pricing &amp; Calculator
                  </Link>
                </li>
                <li>
                  <Link href="/#gallery" className="transition-colors hover:text-banner-fg">
                    Before &amp; After Gallery
                  </Link>
                </li>
                <li>
                  <Link href="/book" className="transition-colors hover:text-banner-fg">
                    Online Booking
                  </Link>
                </li>
                <li>
                  <Link href="/track" className="transition-colors hover:text-banner-fg">
                    Track Booking Status
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-[0.2em] text-banner-gold uppercase">
                Signature Services
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-banner-fg-muted">
                {services.slice(0, 6).map((svc) => (
                  <li key={svc.slug}>
                    <Link
                      href={`/services/${svc.slug}`}
                      className="transition-colors hover:text-banner-fg"
                    >
                      {svc.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-[0.2em] text-banner-gold uppercase">
                Studio Contact
              </h3>
              <ul className="mt-5 space-y-4 text-sm text-banner-fg-secondary">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-banner-accent" />
                  <span className="leading-relaxed text-banner-fg-muted">
                    {settings.addressLine1}
                    {settings.addressLine2 ? `, ${settings.addressLine2}` : ""},{" "}
                    {settings.cityStatePin}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-banner-teal" />
                  <a href={`tel:${cleanTel}`} className="transition-colors hover:text-banner-fg">
                    {settings.phone}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-banner-gold" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="break-all transition-colors hover:text-banner-fg"
                  >
                    {settings.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-banner-teal" />
                  <span className="text-banner-fg-muted">{settings.businessHours}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-banner-border pt-8 text-xs text-banner-fg-muted sm:flex-row sm:items-center">
            <p>
              {settings.footerCopyright ||
                `© ${year} ${settings.brandName}. All rights reserved.`}
            </p>
            <div className="flex items-center gap-5">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 font-medium text-banner-fg-secondary transition-colors hover:text-banner-gold"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-banner-teal" />
                Admin Portal
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
