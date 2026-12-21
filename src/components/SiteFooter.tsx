import Link from "next/link";
import { Mail, MapPin, Phone, Clock, ShieldCheck, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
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
    <footer className="border-t border-[#2A303A] bg-[#0B0C0F] pb-24 lg:pb-0">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <BrandLogo />
            <p className="mt-5 text-sm leading-relaxed text-[#8F98A6]">
              {settings.brandTagline}. Engineered wash processes, optical LED inspection bays,
              and bespoke paint protection for drivers who refuse ordinary washes.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center rounded-md border border-[#2A303A] bg-[#1C2027] px-3 text-xs font-medium text-[#C5CBD3] transition-colors hover:border-[#1677FF] hover:text-white"
                >
                  Instagram
                </a>
              )}
              {settings.youtubeUrl && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center rounded-md border border-[#2A303A] bg-[#1C2027] px-3 text-xs font-medium text-[#C5CBD3] transition-colors hover:border-[#1677FF] hover:text-white"
                >
                  YouTube
                </a>
              )}
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center rounded-md border border-[#2A303A] bg-[#1C2027] px-3 text-xs font-medium text-[#C5CBD3] transition-colors hover:border-[#1677FF] hover:text-white"
                >
                  Facebook
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] text-white uppercase">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#8F98A6]">
              <li>
                <Link href="/#about" className="transition-colors hover:text-white">
                  About Studio
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition-colors hover:text-white">
                  All Services
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="transition-colors hover:text-white">
                  Pricing &amp; Calculator
                </Link>
              </li>
              <li>
                <Link href="/#gallery" className="transition-colors hover:text-white">
                  Before &amp; After Gallery
                </Link>
              </li>
              <li>
                <Link href="/book" className="transition-colors hover:text-white">
                  Online Booking
                </Link>
              </li>
              <li>
                <Link href="/track" className="transition-colors hover:text-white">
                  Track Booking Status
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] text-white uppercase">
              Signature Services
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#8F98A6]">
              {services.slice(0, 6).map((svc) => (
                <li key={svc.slug}>
                  <Link
                    href={`/services/${svc.slug}`}
                    className="transition-colors hover:text-white"
                  >
                    {svc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] text-white uppercase">
              Studio Contact
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-[#C5CBD3]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1677FF]" />
                <span className="leading-relaxed text-[#8F98A6]">
                  {settings.addressLine1}
                  {settings.addressLine2 ? `, ${settings.addressLine2}` : ""},{" "}
                  {settings.cityStatePin}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#1677FF]" />
                <a href={`tel:${cleanTel}`} className="transition-colors hover:text-white">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#1677FF]" />
                <a
                  href={`mailto:${settings.email}`}
                  className="transition-colors hover:text-white"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#1677FF]" />
                <span className="text-[#8F98A6]">{settings.businessHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#2A303A] pt-8 text-xs text-[#8F98A6] sm:flex-row sm:items-center">
          <p>
            &copy; {year} {settings.brandName}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 font-medium text-[#C5CBD3] transition-colors hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#1677FF]" />
              Admin Portal
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
