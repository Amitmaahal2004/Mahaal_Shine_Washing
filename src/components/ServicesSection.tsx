"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import {
  CAR_TYPES,
  SERVICE_CATEGORIES,
  type CarType,
} from "@/lib/constants";
import {
  cn,
  formatCurrency,
  formatDuration,
  getServicePriceForCarType,
} from "@/lib/format";
import { SectionHeading } from "./MotionPrimitives";

export interface ServiceViewItem {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  category: string;
  imageUrl: string;
  durationMinutes: number;
  highlightsList: string[];
  priceHatchback: number;
  priceSedan: number;
  priceSuv: number;
  priceLuxury: number;
  isFeatured: boolean;
}

interface ServicesSectionProps {
  services: ServiceViewItem[];
  currencySymbol: string;
  currencyCode: string;
}

export function ServicesSection({
  services,
  currencySymbol,
  currencyCode,
}: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [carType, setCarType] = useState<CarType>("SEDAN");
  const [loading, setLoading] = useState(false);
  const [filteredRemote, setFilteredRemote] = useState<ServiceViewItem[] | null>(null);

  const handleCategoryChange = async (category: string) => {
    setSelectedCategory(category);
    setLoading(true);
    try {
      const url =
        category === "ALL"
          ? "/api/services"
          : `/api/services?category=${encodeURIComponent(category)}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setFilteredRemote(data.services);
      } else {
        setFilteredRemote(null);
      }
    } catch {
      setFilteredRemote(null);
    } finally {
      setLoading(false);
    }
  };

  const displayServices = useMemo(() => {
    if (filteredRemote) return filteredRemote;
    if (selectedCategory === "ALL") return services;
    return services.filter((s) => s.category === selectedCategory);
  }, [filteredRemote, selectedCategory, services]);

  return (
    <section
      id="services"
      className="border-b border-hairline bg-bg-secondary py-16 sm:py-20 lg:py-28"
    >
      <div className="site-container">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Our Services"
            title="Engineered care for every surface."
            description="Select your vehicle tier to preview live studio pricing across all wash, interior, detailing, and ceramic protection packages."
          />

          {/* Vehicle Tier Selector */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-fg-muted uppercase">
              Preview Price For
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg border border-hairline bg-surface p-1">
              {CAR_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setCarType(type.value)}
                  className={cn(
                    "rounded-md px-3 py-2 text-xs font-semibold transition-colors sm:px-3.5",
                    carType === type.value
                      ? "btn-pahadi"
                      : "text-fg-secondary hover:bg-surface-hover hover:text-fg-primary"
                  )}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs (AJAX backed) */}
        <div className="mt-10 flex flex-wrap items-center gap-2 border-b border-hairline pb-6">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => handleCategoryChange(cat.value)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                selectedCategory === cat.value
                  ? "border-accent bg-accent-soft-strong text-accent-text"
                  : "border-hairline bg-surface text-fg-secondary hover:border-hairline-strong hover:text-fg-primary"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div
          className={cn(
            "mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 transition-opacity",
            loading ? "opacity-60" : "opacity-100"
          )}
        >
          {displayServices.map((service) => {
            const price = getServicePriceForCarType(service, carType);
            return (
              <article
                key={service.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-hairline bg-surface-alt surface-shadow transition-all duration-300 hover:-translate-y-1 hover:border-accent"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-elevated">
                  <Image
                    src={service.imageUrl}
                    alt={service.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1536px) 33vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, var(--media-scrim-start) 0%, transparent 55%)",
                    }}
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                    <span className="rounded border border-media-badge-border bg-media-badge-bg px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-media-badge-fg uppercase backdrop-blur-sm">
                      {service.category}
                    </span>
                    {service.isFeatured && (
                      <span
                        className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-on-accent uppercase"
                        style={{
                          backgroundImage:
                            "linear-gradient(125deg, var(--accent) 0%, var(--accent-2) 100%)",
                        }}
                      >
                        <Sparkles className="h-3 w-3" />
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded border border-media-badge-border bg-media-badge-bg px-2.5 py-1 text-[11px] font-medium text-media-badge-fg backdrop-blur-sm">
                    <Clock className="h-3 w-3 text-media-accent" />
                    {formatDuration(service.durationMinutes)}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-fg-primary sm:text-xl">
                      {service.name}
                    </h3>
                    <div className="shrink-0 text-right">
                      <div className="font-display text-lg font-bold text-fg-primary">
                        {formatCurrency(price, currencySymbol, currencyCode)}
                      </div>
                      <div className="text-[10px] font-medium tracking-wider text-fg-muted uppercase">
                        {carType}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                    {service.shortDescription}
                  </p>

                  {service.highlightsList.length > 0 && (
                    <ul className="mt-5 space-y-1.5 border-t border-hairline pt-4 text-xs text-fg-secondary">
                      {service.highlightsList.slice(0, 3).map((pt) => (
                        <li key={pt} className="flex items-center gap-2">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-accent" />
                          <span className="truncate">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                    <Link
                      href={`/services/${service.slug}`}
                      className="text-xs font-medium text-fg-secondary transition-colors hover:text-fg-primary"
                    >
                      View details
                    </Link>
                    <Link
                      href={`/book?service=${encodeURIComponent(service.slug)}&vehicle=${carType}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-4 py-2 text-xs font-semibold text-fg-primary transition-colors hover:border-accent hover:bg-accent hover:text-on-accent"
                    >
                      Book Now
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-center">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-6 py-3 text-sm font-medium text-fg-secondary transition-colors hover:border-accent hover:text-fg-primary"
          >
            View Complete Service Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
