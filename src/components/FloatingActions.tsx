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
        className="fixed right-6 bottom-6 z-40 hidden items-center gap-2.5 rounded-full border border-success-border bg-surface px-4 py-3 text-sm font-medium text-fg-primary elevated-shadow transition-transform duration-200 hover:-translate-y-0.5 hover:border-success lg:inline-flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-success text-on-success">
          <MessageCircle className="h-4 w-4 fill-current" />
        </span>
        <span className="pr-1">WhatsApp</span>
      </a>

      {/* Mobile sticky quick-action bar */}
      <div className="fixed right-0 bottom-0 left-0 z-40 border-t border-hairline bg-[var(--header-bg)] px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-3 gap-2">
          <a
            href={`tel:${cleanTel}`}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-hairline bg-surface py-2.5 text-xs font-medium text-fg-primary transition-colors hover:bg-surface-hover"
          >
            <Phone className="h-3.5 w-3.5 shrink-0 text-accent-text" />
            <span className="truncate">Call</span>
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-lg border border-success-border bg-surface py-2.5 text-xs font-medium text-fg-primary transition-colors hover:bg-surface-hover"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0 text-success-fg" />
            <span className="truncate">WhatsApp</span>
          </a>
          <Link
            href="/book"
            className="btn-pahadi flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold"
          >
            <CalendarCheck className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Book Now</span>
          </Link>
        </div>
      </div>
    </>
  );
}
