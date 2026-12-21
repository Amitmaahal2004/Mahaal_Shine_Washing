import type { Metadata } from "next";
import { getActiveServices, getPublicSettings } from "@/lib/data";
import { SiteHeader } from "@/components/SiteHeader";
import { ServicesSection } from "@/components/ServicesSection";
import { PricingSection } from "@/components/PricingSection";
import { SiteFooter } from "@/components/SiteFooter";
import { FloatingActions } from "@/components/FloatingActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services & Pricing",
  description:
    "Explore every wash, deep interior cleaning, full detailing, engine bay, and ceramic coating service at Mahaal SYNDICATE.",
};

export default async function ServicesPage() {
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
      <main className="pt-16 sm:pt-20">
        <section className="pahadi-aurora-bg border-b border-hairline bg-bg-primary py-12 sm:py-16">
          <div className="site-container">
            <div className="text-[11px] font-semibold tracking-[0.26em] text-accent-text uppercase">
              Full Studio Menu
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-fg-primary sm:text-5xl">
              Detailing Services &amp; Rates
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fg-secondary sm:text-base">
              Every service is tailored to your vehicle&apos;s size and paintwork inside our
              controlled detailing bays.
            </p>
          </div>
        </section>
        <ServicesSection
          services={services}
          currencySymbol={settings.currencySymbol}
          currencyCode={settings.currencyCode}
        />
        <PricingSection
          services={services}
          currencySymbol={settings.currencySymbol}
          currencyCode={settings.currencyCode}
        />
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
