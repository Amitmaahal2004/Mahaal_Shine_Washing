"use client";

import Link from "next/link";
import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { buildWhatsAppGeneralUrl } from "@/lib/format";

export function FloatingActions({
  phone,
  whatsappNumber,
}: {
  phone: string;
  whatsappNumber: string;
}) {
  const cleanTel = phone.replace(/[^\d+]/g, "");
  const whatsappUrl = buildWhatsAppGeneralUrl(whatsappNumber);

  return (
    <>
      {/* Desktop WhatsApp floating button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed right-6 bottom-6 z-40 hidden items-center gap-2.5 rounded-full border border-emerald-500/40 bg-[#15181E] px-4 py-3 text-sm font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:border-emerald-400 lg:inline-flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-[#0B0C0F]">
          <MessageCircle className="h-4 w-4 fill-current" />
        </span>
        <span className="pr-1">WhatsApp</span>
      </a>

      {/* Mobile sticky quick-action bar */}
      <div className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#2A303A] bg-[#101114]/95 px-3 py-2.5 backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-3 gap-2">
          <a
            href={`tel:${cleanTel}`}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[#2A303A] bg-[#1C2027] py-2.5 text-xs font-medium text-white"
          >
            <Phone className="h-3.5 w-3.5 text-[#1677FF]" />
            Call
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-[#1C2027] py-2.5 text-xs font-medium text-white"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
            WhatsApp
          </a>
          <Link
            href="/book"
            className="flex items-center justify-center gap-1.5 rounded-lg bg-[#1677FF] py-2.5 text-xs font-semibold text-white"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Book Now
          </Link>
        </div>
      </div>
    </>
  );
}
