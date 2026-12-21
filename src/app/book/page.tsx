import type { Metadata } from "next";
import { getActiveServices, getPublicSettings } from "@/lib/data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BookingWizard } from "@/components/BookingWizard";
import { FloatingActions } from "@/components/FloatingActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Your Wash",
  description:
    "Reserve your dedicated detailing bay online in seconds. Real-time time slot availability, transparent vehicle pricing, and instant WhatsApp confirmation.",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; vehicle?: string }>;
}) {
  const sp = await searchParams;
  const [settings, services] = await Promise.all([
    getPublicSettings(),
    getActiveServices(),
  ]);

  return (
    <>
      <SiteHeader
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />
      <main className="min-h-screen bg-[#101114] pt-28 pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-10 max-w-2xl">
            <div className="text-[11px] font-semibold tracking-[0.26em] text-[#1677FF] uppercase">
              Online Bay Reservation
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Book Your Wash
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#C5CBD3] sm:text-base">
              Quick 6-step reservation with live bay availability and zero advance fee.
            </p>
          </div>

          <BookingWizard
            services={services}
            currencySymbol={settings.currencySymbol}
            currencyCode={settings.currencyCode}
            initialServiceSlug={sp.service}
            initialVehicle={sp.vehicle}
          />
        </div>
      </main>
      <SiteFooter
        settings={settings}
        services={services.map((s) => ({ slug: s.slug, name: s.name }))}
      />
      <FloatingActions
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />
    </>
  );
}
