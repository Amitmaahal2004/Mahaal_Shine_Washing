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
      <main className="pahadi-aurora-bg min-h-screen bg-bg-primary pt-24 pb-20 sm:pt-28 sm:pb-24">
        <div className="site-container">
          <div className="mb-8 max-w-2xl sm:mb-10">
            <div className="text-[11px] font-semibold tracking-[0.26em] text-accent-text uppercase">
              Online Bay Reservation
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg-primary sm:text-5xl">
              Book Your Wash
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-fg-secondary sm:text-base">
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
