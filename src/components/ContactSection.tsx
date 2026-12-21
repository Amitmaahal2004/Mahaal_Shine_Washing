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
    <section id="contact" className="bg-[#101114] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <SectionHeading
                eyebrow="Location & Contact"
                title="Visit the flagship studio."
                description="Conveniently located with dedicated drive-in bays, covered waiting lounge, and instant concierge support on WhatsApp."
              />

              <div className="mt-8 space-y-5 rounded-xl border border-[#2A303A] bg-[#15181E] p-6">
                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1677FF]" />
                  <div>
                    <div className="text-xs font-semibold tracking-[0.16em] text-[#8F98A6] uppercase">
                      Studio Address
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-white">
                      {settings.addressLine1}
                      {settings.addressLine2 ? `, ${settings.addressLine2}` : ""}
                      <br />
                      {settings.cityStatePin}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#2A303A] pt-4">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#1677FF]" />
                  <div>
                    <div className="text-xs font-semibold tracking-[0.16em] text-[#8F98A6] uppercase">
                      Concierge Phone
                    </div>
                    <a
                      href={`tel:${cleanTel}`}
                      className="mt-1 block text-sm font-medium text-white hover:text-[#1677FF]"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#2A303A] pt-4">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#1677FF]" />
                  <div>
                    <div className="text-xs font-semibold tracking-[0.16em] text-[#8F98A6] uppercase">
                      Email
                    </div>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-1 block text-sm font-medium text-white hover:text-[#1677FF]"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#2A303A] pt-4">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#1677FF]" />
                  <div>
                    <div className="text-xs font-semibold tracking-[0.16em] text-[#8F98A6] uppercase">
                      Business Hours
                    </div>
                    <p className="mt-1 text-sm text-white">{settings.businessHours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/book"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF]"
              >
                <CalendarCheck className="h-4 w-4" />
                Book Your Wash
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-[#1C2027] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:border-emerald-400"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                WhatsApp Us
              </a>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-xl border border-[#2A303A] bg-[#15181E] lg:col-span-7">
            <div className="relative min-h-[360px] flex-1 bg-[#1C2027]">
              {settings.mapsEmbedUrl ? (
                <iframe
                  src={settings.mapsEmbedUrl}
                  title={`${settings.brandName} Studio Location Map`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full min-h-[360px] w-full border-0 grayscale-[0.4] contrast-[1.08]"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#8F98A6]">
                  Map location configurable from Admin Settings
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-[#2A303A] bg-[#15181E] px-6 py-4">
              <span className="text-xs text-[#C5CBD3]">
                {settings.addressLine2 || settings.cityStatePin}
              </span>
              {settings.mapsLinkUrl && (
                <a
                  href={settings.mapsLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1677FF] hover:text-[#2C86FF]"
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
