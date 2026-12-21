import Link from "next/link";
import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  Mail,
  ExternalLink,
  CalendarCheck,
} from "lucide-react";
import { buildWhatsAppGeneralUrl } from "@/lib/format";
import type { PublicSiteSettings } from "@/lib/data";
import { SectionHeading } from "./MotionPrimitives";

export function ContactSection({ settings }: { settings: PublicSiteSettings }) {
  const cleanTel = settings.phone.replace(/[^\d+]/g, "");
  const whatsappUrl = buildWhatsAppGeneralUrl(settings.whatsappNumber);

  return (
    <section id="contact" className="bg-bg-primary py-16 sm:py-20 lg:py-28">
      <div className="site-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <SectionHeading
                eyebrow="Location & Contact"
                title="Visit the flagship studio."
                description="Conveniently located with dedicated drive-in bays, covered waiting lounge, and instant concierge support on WhatsApp."
              />

              <div className="mt-8 space-y-5 rounded-xl border border-hairline bg-surface p-5 surface-shadow sm:p-6">
                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent-text" />
                  <div>
                    <div className="text-xs font-semibold tracking-[0.16em] text-fg-muted uppercase">
                      Studio Address
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-fg-primary">
                      {settings.addressLine1}
                      {settings.addressLine2 ? `, ${settings.addressLine2}` : ""}
                      <br />
                      {settings.cityStatePin}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-hairline pt-4">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent-text" />
                  <div>
                    <div className="text-xs font-semibold tracking-[0.16em] text-fg-muted uppercase">
                      Concierge Phone
                    </div>
                    <a
                      href={`tel:${cleanTel}`}
                      className="mt-1 block text-sm font-medium text-fg-primary hover:text-accent-text"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-hairline pt-4">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent-text" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold tracking-[0.16em] text-fg-muted uppercase">
                      Email
                    </div>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-1 block break-all text-sm font-medium text-fg-primary hover:text-accent-text"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-hairline pt-4">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent-text" />
                  <div>
                    <div className="text-xs font-semibold tracking-[0.16em] text-fg-muted uppercase">
                      Business Hours
                    </div>
                    <p className="mt-1 text-sm text-fg-primary">{settings.businessHours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/book"
                className="btn-pahadi inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold"
              >
                <CalendarCheck className="h-4 w-4" />
                Book Your Wash
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-success-border bg-surface px-5 py-3.5 text-sm font-semibold text-fg-primary transition-colors hover:border-success hover:bg-surface-hover"
              >
                <MessageCircle className="h-4 w-4 text-success-fg" />
                WhatsApp Us
              </a>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface surface-shadow lg:col-span-7">
            <div className="relative min-h-[320px] flex-1 bg-surface-elevated sm:min-h-[380px]">
              {settings.mapsEmbedUrl ? (
                <iframe
                  src={settings.mapsEmbedUrl}
                  title={`${settings.brandName} Studio Location Map`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full min-h-[320px] w-full border-0 sm:min-h-[380px]"
                  style={{ filter: "var(--map-filter)" }}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-fg-muted">
                  Map location configurable from Admin Settings
                </div>
              )}
            </div>
            <div className="pahadi-jewel-panel flex flex-wrap items-center justify-between gap-2 border-t border-banner-border px-5 py-4 sm:px-6">
              <span className="text-xs text-banner-fg-secondary">
                {settings.addressLine2 || settings.cityStatePin}
              </span>
              {settings.mapsLinkUrl && (
                <a
                  href={settings.mapsLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-banner-gold hover:text-banner-fg"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
