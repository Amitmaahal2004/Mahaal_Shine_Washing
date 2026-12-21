"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/format";
import { SectionHeading } from "./MotionPrimitives";

export interface FaqViewItem {
  id: string;
  question: string;
  answer: string;
}

export function FaqSection({ faqs }: { faqs: FaqViewItem[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="pahadi-aurora-bg border-b border-hairline bg-bg-secondary py-16 sm:py-20 lg:py-28"
    >
      <div className="site-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start lg:col-span-4">
            <SectionHeading
              eyebrow="FAQ"
              title="Answers before you roll in."
              description="Quick details on bay timings, vehicle pricing tiers, ceramic coating cure cycles, and live tracking."
            />
          </div>

          <div className="divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface-alt surface-shadow lg:col-span-8">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-surface-hover/50 sm:gap-6 sm:px-6"
                  >
                    <span className="font-display text-base font-medium text-fg-primary sm:text-lg">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 shrink-0 text-accent-text transition-transform duration-200",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-6 text-sm leading-relaxed text-fg-secondary sm:px-6">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
