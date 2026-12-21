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
      className="border-b border-[#2A303A] bg-[#15181E] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Our Services"
            title="Engineered care for every surface."
            description="Select your vehicle tier to preview live studio pricing across all wash, interior, detailing, and ceramic protection packages."
          />

          {/* Vehicle Tier Selector */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8F98A6] uppercase">
              Preview Price For
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg border border-[#2A303A] bg-[#101114] p-1">
              {CAR_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setCarType(type.value)}
                  className={cn(
                    "rounded-md px-3.5 py-2 text-xs font-semibold transition-colors",
                    carType === type.value
                      ? "bg-[#1677FF] text-white"
                      : "text-[#C5CBD3] hover:bg-[#1C2027] hover:text-white"
                  )}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs (AJAX backed) */}
        <div className="mt-10 flex flex-wrap items-center gap-2 border-b border-[#2A303A] pb-6">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => handleCategoryChange(cat.value)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                selectedCategory === cat.value
                  ? "border-[#1677FF] bg-[#1677FF]/15 text-white"
                  : "border-[#2A303A] bg-[#101114] text-[#C5CBD3] hover:border-[#C5CBD3]/40 hover:text-white"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div
          className={cn(
            "mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 transition-opacity",
            loading ? "opacity-60" : "opacity-100"
          )}
        >
          {displayServices.map((service) => {
            const price = getServicePriceForCarType(service, carType);
            return (
              <article
                key={service.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#2A303A] bg-[#101114] transition-colors hover:border-[#1677FF]/60"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1C2027]">
                  <Image
                    src={service.imageUrl}
                    alt={service.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101114]/85 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="rounded border border-[#2A303A] bg-[#101114]/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#C5CBD3] uppercase">
                      {service.category}
                    </span>
                    {service.isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#1677FF] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-white uppercase">
                        <Sparkles className="h-3 w-3" />
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded border border-[#2A303A] bg-[#101114]/90 px-2.5 py-1 text-[11px] font-medium text-[#C5CBD3]">
                    <Clock className="h-3 w-3 text-[#1677FF]" />
                    {formatDuration(service.durationMinutes)}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-xl font-semibold text-white">
                      {service.name}
                    </h3>
                    <div className="text-right shrink-0">
                      <div className="font-display text-lg font-bold text-white">
                        {formatCurrency(price, currencySymbol, currencyCode)}
                      </div>
                      <div className="text-[10px] font-medium tracking-wider text-[#8F98A6] uppercase">
                        {carType}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#8F98A6]">
                    {service.shortDescription}
                  </p>

                  {service.highlightsList.length > 0 && (
                    <ul className="mt-5 space-y-1.5 border-t border-[#2A303A] pt-4 text-xs text-[#C5CBD3]">
                      {service.highlightsList.slice(0, 3).map((pt) => (
                        <li key={pt} className="flex items-center gap-2">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-[#1677FF]" />
                          <span className="truncate">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                    <Link
                      href={`/services/${service.slug}`}
                      className="text-xs font-medium text-[#C5CBD3] transition-colors hover:text-white"
                    >
                      View details
                    </Link>
                    <Link
                      href={`/book?service=${encodeURIComponent(service.slug)}&vehicle=${carType}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C2027] border border-[#2A303A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#1677FF] hover:bg-[#1677FF]"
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
            className="inline-flex items-center gap-2 rounded-lg border border-[#2A303A] bg-[#101114] px-6 py-3 text-sm font-medium text-[#C5CBD3] transition-colors hover:border-[#1677FF] hover:text-white"
          >
            View Complete Service Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
