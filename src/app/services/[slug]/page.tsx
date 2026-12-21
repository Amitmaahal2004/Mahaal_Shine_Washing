import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarCheck, CheckCircle2, Clock, MessageCircle } from "lucide-react";
import {
  getActiveServices,
  getPublicSettings,
  getServiceBySlug,
} from "@/lib/data";
import { CAR_TYPES } from "@/lib/constants";
import {
  buildWhatsAppGeneralUrl,
  formatCurrency,
  formatDuration,
  getServicePriceForCarType,
} from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FloatingActions } from "@/components/FloatingActions";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.name,
    description: service.shortDescription,
    openGraph: {
      title: `${service.name} | Mahaal SYNDICATE`,
      description: service.shortDescription,
      images: [service.imageUrl],
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, service, allServices] = await Promise.all([
    getPublicSettings(),
    getServiceBySlug(slug),
    getActiveServices(),
  ]);

  if (!service) notFound();

  const whatsappUrl = buildWhatsAppGeneralUrl(
    settings.whatsappNumber,
    `Hi Mahaal SYNDICATE, I'd like to enquire about *${service.name}*.`
  );

  return (
    <>
      <SiteHeader
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />
      <main className="min-h-screen bg-bg-primary pt-22 pb-20 sm:pt-28 sm:pb-24">
        <div className="site-container">
          <Link
            href="/#services"
            className="inline-flex items-center gap-2 text-xs font-medium text-fg-secondary transition-colors hover:text-fg-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to all services
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7 xl:col-span-8">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-hairline bg-surface-elevated surface-shadow xl:aspect-[16/9]">
                <Image
                  src={service.imageUrl}
                  alt={service.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              </div>

              <div className="mt-8">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="rounded border border-hairline bg-surface-elevated px-2.5 py-1 font-semibold tracking-[0.16em] text-accent-text uppercase">
                    {service.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-fg-secondary">
                    <Clock className="h-3.5 w-3.5 text-accent-text" />
                    Approx. {formatDuration(service.durationMinutes)}
                  </span>
                </div>

                <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-fg-primary sm:text-5xl">
                  {service.name}
                </h1>
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-fg-secondary sm:text-base">
                  {service.description}
                </p>

                {service.highlightsList.length > 0 && (
                  <div className="mt-8 rounded-xl border border-hairline bg-surface p-5 surface-shadow sm:p-6">
                    <h2 className="text-xs font-semibold tracking-[0.2em] text-fg-primary uppercase">
                      What&apos;s Included
                    </h2>
                    <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {service.highlightsList.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2.5 text-sm text-fg-secondary"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 xl:col-span-4">
              <div className="pahadi-jewel-panel sticky top-28 overflow-hidden rounded-2xl border border-banner-border elevated-shadow">
                <div className="pahadi-trim-bar w-full" aria-hidden="true" />
                <div className="p-5 sm:p-8">
                  <div className="text-[11px] font-bold tracking-[0.2em] text-banner-gold uppercase">
                    Vehicle Tier Pricing
                  </div>
                  <p className="mt-2 text-xs text-banner-fg-muted">
                    Select your vehicle class to jump directly into booking.
                  </p>

                  <div className="mt-6 space-y-3">
                    {CAR_TYPES.map((tier) => {
                      const price = getServicePriceForCarType(service, tier.value);
                      return (
                        <Link
                          key={tier.value}
                          href={`/book?service=${encodeURIComponent(service.slug)}&vehicle=${tier.value}`}
                          className="flex items-center justify-between gap-3 rounded-lg border border-banner-border bg-banner-surface px-4 py-4 transition-colors hover:border-banner-gold"
                        >
                          <div className="min-w-0">
                            <div className="font-display text-sm font-semibold text-banner-fg">
                              {tier.label}
                            </div>
                            <div className="text-[11px] text-banner-fg-muted">
                              {tier.subtitle}
                            </div>
                          </div>
                          <div className="shrink-0 font-display text-lg font-bold text-banner-gold">
                            {formatCurrency(
                              price,
                              settings.currencySymbol,
                              settings.currencyCode
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="mt-6 space-y-3">
                    <Link
                      href={`/book?service=${encodeURIComponent(service.slug)}`}
                      className="btn-pahadi flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold"
                    >
                      <CalendarCheck className="h-4 w-4" />
                      Book {service.name}
                    </Link>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-banner-border bg-banner-surface px-5 py-3 text-sm font-medium text-banner-fg transition-colors hover:border-banner-teal"
                    >
                      <MessageCircle className="h-4 w-4 text-banner-teal" />
                      Ask on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter
        settings={settings}
        services={allServices.map((s) => ({ slug: s.slug, name: s.name }))}
      />
      <FloatingActions
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />
    </>
  );
}
