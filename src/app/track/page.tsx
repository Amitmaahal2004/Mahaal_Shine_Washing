import type { Metadata } from "next";
import { getActiveServices, getPublicSettings } from "@/lib/data";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TrackingClient } from "@/components/TrackingClient";
import { FloatingActions } from "@/components/FloatingActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Booking",
  description:
    "Track live detailing progress for your vehicle at Mahaal SYNDICATE using your Booking ID and mobile number.",
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; mobile?: string }>;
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
              Live Studio Status
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg-primary sm:text-5xl">
              Track Your Booking
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-fg-secondary sm:text-base">
              Enter your unique Booking ID and registered mobile number to inspect your
              vehicle&apos;s live status inside our detailing bay.
            </p>
          </div>
          <TrackingClient
            initialCode={sp.code ?? ""}
            initialMobile={sp.mobile ?? ""}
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
