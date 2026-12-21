"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Menu, Phone, X, ArrowUpRight, MessageCircle, User } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { KulluBand } from "./PahadiAccents";
import { buildWhatsAppGeneralUrl, cn } from "@/lib/format";

interface SiteHeaderProps {
  phone: string;
  whatsappNumber: string;
  navLinks?: Array<{ href: string; label: string }>;
}

const DEFAULT_NAV_LINKS = [
  { href: "/#services", label: "Services" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/track", label: "Track Booking" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader({ phone, whatsappNumber, navLinks }: SiteHeaderProps) {
  const NAV_LINKS = navLinks && navLinks.length > 0 ? navLinks : DEFAULT_NAV_LINKS;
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
  const isElevated = scrolled || pathname !== "/";
  const overHero = !isElevated;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 right-0 left-0 z-50 transition-all duration-300",
          isElevated
            ? "border-b border-hairline bg-[var(--header-bg)] shadow-sm backdrop-blur-md"
            : "border-b border-transparent bg-[linear-gradient(to_bottom,var(--header-top-start),var(--header-top-end))]"
        )}
      >
        <KulluBand height={8} idSuffix="header" />
        <div className="site-container flex h-16 items-center justify-between gap-3 sm:h-20">
          <BrandLogo inverted={overHero} />

          <nav className="hidden items-center gap-5 lg:flex xl:gap-8" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active = link.href === pathname;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "whitespace-nowrap text-[13px] font-medium tracking-wide transition-colors",
                    overHero
                      ? active
                        ? "text-banner-gold"
                        : "text-[var(--header-top-muted)] hover:text-[var(--header-top-fg)]"
                      : active
                      ? "text-accent-text"
                      : "text-fg-secondary hover:text-fg-primary"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden shrink-0 items-center gap-2.5 lg:flex xl:gap-3">
            <a
              href={`tel:${cleanTel}`}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors xl:px-3.5",
                overHero
                  ? "border-[var(--header-top-border)] bg-[var(--header-top-pill-bg)] text-[var(--header-top-fg)] backdrop-blur-sm hover:border-banner-gold"
                  : "border-hairline bg-surface/90 text-fg-secondary hover:border-heritage hover:text-fg-primary"
              )}
              aria-label={`Call ${phone}`}
              title={phone}
            >
              <Phone
                className={cn(
                  "h-3.5 w-3.5",
                  overHero ? "text-banner-gold" : "text-heritage-bright"
                )}
              />
              <span className="hidden whitespace-nowrap xl:inline">{phone}</span>
            </a>
            <ThemeToggle
              compact
              className={
                overHero
                  ? "border-[var(--header-top-border)] bg-[var(--header-top-pill-bg)] text-[var(--header-top-fg)] backdrop-blur-sm hover:border-banner-gold hover:bg-[var(--header-top-pill-bg)] hover:text-banner-gold"
                  : ""
              }
            />
            <Link
              href="/login"
              className={cn(
                "inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors",
                overHero
                  ? "border-[var(--header-top-border)] bg-[var(--header-top-pill-bg)] text-[var(--header-top-fg)] backdrop-blur-sm hover:border-banner-gold"
                  : "border-hairline bg-surface/90 text-fg-primary hover:border-heritage"
              )}
              title="Sign In / My Account"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden 2xl:inline">Sign In</span>
            </Link>
            <Link
              href="/book"
              className="btn-pahadi inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold xl:px-5"
            >
              <CalendarCheck className="h-4 w-4" />
              Book Your Wash
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <ThemeToggle
              compact
              className={
                overHero
                  ? "border-[var(--header-top-border)] bg-[var(--header-top-pill-bg)] text-[var(--header-top-fg)] backdrop-blur-sm hover:border-banner-gold hover:bg-[var(--header-top-pill-bg)]"
                  : ""
              }
            />
            <Link
              href="/book"
              className="btn-pahadi hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold sm:inline-flex sm:h-10 sm:px-4"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              Book
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors sm:h-10 sm:w-10",
                overHero
                  ? "border-[var(--header-top-border)] bg-[var(--header-top-pill-bg)] text-[var(--header-top-fg)] backdrop-blur-sm"
                  : "border-hairline bg-surface text-fg-primary hover:bg-surface-hover"
              )}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-bg-primary pahadi-aurora-bg pt-22 pb-8 px-5 sm:pt-26 sm:px-8 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <nav className="flex flex-col divide-y divide-hairline border-y border-hairline">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-4 font-display text-xl font-medium text-fg-primary transition-colors hover:text-accent-text"
              >
                {link.label}
                <ArrowUpRight className="h-4 w-4 text-accent-text" />
              </Link>
            ))}
            <Link
              href="/services"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-4 font-display text-xl font-medium text-fg-primary transition-colors hover:text-accent-text"
            >
              All Services
              <ArrowUpRight className="h-4 w-4 text-accent-text" />
            </Link>
          </nav>

          <div className="mt-7 space-y-3">
            <Link
              href="/book"
              onClick={() => setMobileOpen(false)}
              className="btn-pahadi flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold"
            >
              <CalendarCheck className="h-4 w-4" />
              Book Your Wash
            </Link>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={`tel:${cleanTel}`}
                className="flex items-center justify-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-3 text-sm font-medium text-fg-primary transition-colors hover:border-heritage"
              >
                <Phone className="h-4 w-4 text-heritage-bright" />
                Call Now
              </a>
              <a
                href={buildWhatsAppGeneralUrl(whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-lg border border-success-border bg-surface px-4 py-3 text-sm font-medium text-fg-primary transition-colors hover:border-success"
              >
                <MessageCircle className="h-4 w-4 text-success-fg" />
                WhatsApp
              </a>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-4 py-3">
              <span className="text-sm font-medium text-fg-secondary">Appearance</span>
              <ThemeToggle showLabel />
            </div>
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-hairline bg-surface px-5 py-3 text-sm font-semibold text-fg-primary"
            >
              <User className="h-4 w-4 text-heritage-bright" />
              Sign In / My Account
            </Link>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-5 text-xs text-fg-muted">
            <span>{phone}</span>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="font-medium text-fg-secondary hover:text-accent-text"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
