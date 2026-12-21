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
      title: `${service.name} | Maahal SYNDICATE`,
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
    `Hi Maahal SYNDICATE, I'd like to enquire about *${service.name}*.`
  );

  return (
    <>
      <SiteHeader
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />
      <main className="min-h-screen bg-[#101114] pt-24 pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Link
            href="/#services"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#C5CBD3] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to all services
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#2A303A] bg-[#1C2027]">
                <Image
                  src={service.imageUrl}
                  alt={service.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>

              <div className="mt-8">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="rounded border border-[#2A303A] bg-[#1C2027] px-2.5 py-1 font-semibold tracking-[0.16em] text-[#1677FF] uppercase">
                    {service.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#C5CBD3]">
                    <Clock className="h-3.5 w-3.5 text-[#1677FF]" />
                    Approx. {formatDuration(service.durationMinutes)}
                  </span>
                </div>

                <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
                  {service.name}
                </h1>
                <p className="mt-4 text-base leading-relaxed text-[#C5CBD3]">
                  {service.description}
                </p>

                {service.highlightsList.length > 0 && (
                  <div className="mt-8 rounded-xl border border-[#2A303A] bg-[#15181E] p-6">
                    <h2 className="text-xs font-semibold tracking-[0.2em] text-white uppercase">
                      What&apos;s Included
                    </h2>
                    <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {service.highlightsList.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2.5 text-sm text-[#C5CBD3]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1677FF]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="sticky top-28 rounded-xl border border-[#2A303A] bg-[#15181E] p-6 sm:p-8">
                <div className="text-[11px] font-semibold tracking-[0.2em] text-[#1677FF] uppercase">
                  Vehicle Tier Pricing
                </div>
                <p className="mt-2 text-xs text-[#8F98A6]">
                  Select your vehicle class to jump directly into booking.
                </p>

                <div className="mt-6 space-y-3">
                  {CAR_TYPES.map((tier) => {
                    const price = getServicePriceForCarType(service, tier.value);
                    return (
                      <Link
                        key={tier.value}
                        href={`/book?service=${encodeURIComponent(service.slug)}&vehicle=${tier.value}`}
                        className="flex items-center justify-between rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-4 transition-colors hover:border-[#1677FF]"
                      >
                        <div>
                          <div className="font-display text-sm font-semibold text-white">
                            {tier.label}
                          </div>
                          <div className="text-[11px] text-[#8F98A6]">
                            {tier.subtitle}
                          </div>
                        </div>
                        <div className="font-display text-lg font-bold text-white">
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
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF]"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Book {service.name}
                  </Link>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-[#1C2027] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-emerald-400"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-400" />
                    Ask on WhatsApp
                  </a>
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
