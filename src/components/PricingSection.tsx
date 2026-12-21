"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, CalendarCheck, Clock, Check } from "lucide-react";
import { CAR_TYPES, type CarType } from "@/lib/constants";
import {
  cn,
  formatCurrency,
  formatDuration,
  getServicePriceForCarType,
} from "@/lib/format";
import { SectionHeading } from "./MotionPrimitives";
import type { ServiceViewItem } from "./ServicesSection";

interface PricingSectionProps {
  services: ServiceViewItem[];
  currencySymbol: string;
  currencyCode: string;
}

export function PricingSection({
  services,
  currencySymbol,
  currencyCode,
}: PricingSectionProps) {
  const [carType, setCarType] = useState<CarType>("SUV");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(() => {
    const first = services.find((s) => s.slug === "premium-wash") ?? services[0];
    return first ? [first.id] : [];
  });

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const summary = useMemo(() => {
    const picked = services.filter((s) => selectedServiceIds.includes(s.id));
    const total = picked.reduce(
      (sum, s) => sum + getServicePriceForCarType(s, carType),
      0
    );
    const duration = picked.reduce((sum, s) => sum + s.durationMinutes, 0);
    return { picked, total, duration };
  }, [services, selectedServiceIds, carType]);

  const primarySlug = summary.picked[0]?.slug ?? "";

  return (
    <section
      id="pricing"
      className="border-b border-hairline bg-bg-primary py-16 sm:py-20 lg:py-28"
    >
      <div className="site-container">
        <SectionHeading
          eyebrow="Service Pricing"
          title="Transparent rates, tailored to your chassis."
          description="Live pricing pulled directly from our studio catalog. Compare rates across all four vehicle classes or calculate an instant estimate below."
        />

        {/* Interactive Calculator Panel */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-12">
          <div className="rounded-xl border border-hairline bg-surface p-5 surface-shadow sm:p-8 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
              <div className="flex items-center gap-2.5">
                <Calculator className="h-5 w-5 text-accent-text" />
                <h3 className="font-display text-lg font-semibold text-fg-primary">
                  Instant Price Calculator
                </h3>
              </div>
              <div className="inline-flex flex-wrap gap-1 rounded-lg border border-hairline bg-surface-input p-1">
                {CAR_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setCarType(type.value)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                      carType === type.value
                        ? "bg-accent text-on-accent"
                        : "text-fg-secondary hover:text-fg-primary"
                    )}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-4 text-xs text-fg-muted">
              Tap one or more services to build your custom detailing estimate:
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
              {services.map((svc) => {
                const active = selectedServiceIds.includes(svc.id);
                const price = getServicePriceForCarType(svc, carType);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => toggleService(svc.id)}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors",
                      active
                        ? "border-accent bg-accent-soft text-fg-primary"
                        : "border-hairline bg-surface-input text-fg-secondary hover:border-hairline-strong hover:text-fg-primary"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                          active
                            ? "border-accent bg-accent text-on-accent"
                            : "border-hairline-strong"
                        )}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                      <span className="truncate text-sm font-medium">{svc.name}</span>
                    </span>
                    <span className="shrink-0 font-display text-sm font-semibold text-fg-primary">
                      {formatCurrency(price, currencySymbol, currencyCode)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sticky Jewel Estimate Summary */}
          <div className="pahadi-jewel-panel flex flex-col justify-between overflow-hidden rounded-2xl border border-banner-border elevated-shadow lg:sticky lg:top-28 lg:self-start lg:col-span-4">
            <div className="pahadi-trim-bar w-full" aria-hidden="true" />
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-8">
              <div>
                <div className="text-[11px] font-bold tracking-[0.22em] text-banner-gold uppercase">
                  Estimated Quote
                </div>
                <div className="mt-3 font-display text-4xl font-bold tracking-tight text-banner-fg sm:text-5xl">
                  {formatCurrency(summary.total, currencySymbol, currencyCode)}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-banner-fg-secondary">
                  <Clock className="h-3.5 w-3.5 text-banner-teal" />
                  Est. studio time: {formatDuration(summary.duration)}
                </div>

                <div className="mt-6 space-y-2.5 border-t border-banner-border pt-5">
                  <div className="flex items-center justify-between text-xs text-banner-fg-muted">
                    <span>Vehicle Tier</span>
                    <span className="font-semibold text-banner-gold">{carType}</span>
                  </div>
                  {summary.picked.map((svc) => (
                    <div
                      key={svc.id}
                      className="flex items-center justify-between gap-2 text-xs text-banner-fg-secondary"
                    >
                      <span className="truncate">{svc.name}</span>
                      <span className="shrink-0 font-medium text-banner-fg">
                        {formatCurrency(
                          getServicePriceForCarType(svc, carType),
                          currencySymbol,
                          currencyCode
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <Link
                  href={`/book?service=${encodeURIComponent(primarySlug)}&vehicle=${carType}`}
                  className="btn-pahadi flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Book Selected Service
                </Link>
                <p className="text-center text-[11px] text-banner-fg-muted">
                  Pay at studio after inspection. Zero advance fee.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full Pricing Matrix Table */}
        <div className="mt-12 overflow-hidden rounded-xl border border-hairline bg-surface surface-shadow">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="pahadi-jewel-panel text-[11px] font-semibold tracking-[0.16em] text-banner-gold uppercase">
                  <th className="px-6 py-4">Service</th>
                  <th className="px-4 py-4">Est. Time</th>
                  <th className="px-4 py-4 text-right">Hatchback</th>
                  <th className="px-4 py-4 text-right">Sedan</th>
                  <th className="px-4 py-4 text-right">SUV</th>
                  <th className="px-6 py-4 text-right">Luxury</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {services.map((svc) => (
                  <tr
                    key={svc.id}
                    className="transition-colors hover:bg-surface-hover/50"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/services/${svc.slug}`}
                        className="font-medium text-fg-primary transition-colors hover:text-accent-text"
                      >
                        {svc.name}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-fg-muted">
                      {formatDuration(svc.durationMinutes)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right font-mono text-xs text-fg-secondary">
                      {formatCurrency(svc.priceHatchback, currencySymbol, currencyCode)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right font-mono text-xs text-fg-secondary">
                      {formatCurrency(svc.priceSedan, currencySymbol, currencyCode)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right font-mono text-xs text-fg-secondary">
                      {formatCurrency(svc.priceSuv, currencySymbol, currencyCode)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right font-mono text-xs font-semibold text-fg-primary">
                      {formatCurrency(svc.priceLuxury, currencySymbol, currencyCode)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
