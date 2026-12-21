"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Menu, Phone, X, ArrowUpRight, MessageCircle } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { buildWhatsAppGeneralUrl, cn } from "@/lib/format";

interface SiteHeaderProps {
  phone: string;
  whatsappNumber: string;
}

const NAV_LINKS = [
  { href: "/#services", label: "Services" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/track", label: "Track Booking" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader({ phone, whatsappNumber }: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const cleanTel = phone.replace(/[^\d+]/g, "");

  return (
    <>
      <header
        className={cn(
          "fixed top-0 right-0 left-0 z-50 transition-colors duration-300",
          scrolled || pathname !== "/"
            ? "border-b border-[#2A303A] bg-[#101114]/95 backdrop-blur-md"
            : "border-b border-transparent bg-gradient-to-b from-[#101114]/90 to-transparent"
        )}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <BrandLogo />

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active = link.href === pathname;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-[13px] font-medium tracking-wide transition-colors hover:text-white",
                    active ? "text-[#1677FF]" : "text-[#C5CBD3]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a
              href={`tel:${cleanTel}`}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2A303A] bg-[#1C2027]/80 px-3.5 py-2 text-xs font-medium text-[#C5CBD3] transition-colors hover:border-[#C5CBD3]/40 hover:text-white"
              aria-label={`Call ${phone}`}
            >
              <Phone className="h-3.5 w-3.5 text-[#1677FF]" />
              <span>{phone}</span>
            </a>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF]"
            >
              <CalendarCheck className="h-4 w-4" />
              Book Your Wash
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2A303A] bg-[#1C2027] text-white lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col bg-[#101114] pt-24 pb-8 px-6 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <nav className="flex flex-col divide-y divide-[#2A303A] border-y border-[#2A303A]">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-4 font-display text-xl font-medium text-white transition-colors hover:text-[#1677FF]"
              >
                {link.label}
                <ArrowUpRight className="h-4 w-4 text-[#8F98A6]" />
              </Link>
            ))}
            <Link
              href="/services"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-4 font-display text-xl font-medium text-white transition-colors hover:text-[#1677FF]"
            >
              All Services
              <ArrowUpRight className="h-4 w-4 text-[#8F98A6]" />
            </Link>
          </nav>

          <div className="mt-8 space-y-3">
            <Link
              href="/book"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-5 py-3.5 text-sm font-semibold text-white"
            >
              <CalendarCheck className="h-4 w-4" />
              Book Your Wash
            </Link>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={`tel:${cleanTel}`}
                className="flex items-center justify-center gap-2 rounded-lg border border-[#2A303A] bg-[#1C2027] px-4 py-3 text-sm font-medium text-white"
              >
                <Phone className="h-4 w-4 text-[#1677FF]" />
                Call Now
              </a>
              <a
                href={buildWhatsAppGeneralUrl(whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-lg border border-[#2A303A] bg-[#1C2027] px-4 py-3 text-sm font-medium text-white"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-[#2A303A] pt-5 text-xs text-[#8F98A6]">
            <span>{phone}</span>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="font-medium text-[#C5CBD3] hover:text-white"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
