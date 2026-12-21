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
      className="border-b border-[#2A303A] bg-[#15181E] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="FAQ"
          title="Answers before you roll in."
          description="Quick details on bay timings, vehicle pricing tiers, ceramic coating cure cycles, and live tracking."
          align="center"
        />

        <div className="mt-12 divide-y divide-[#2A303A] rounded-xl border border-[#2A303A] bg-[#101114]">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left transition-colors hover:bg-[#1C2027]/40"
                >
                  <span className="font-display text-base font-medium text-white sm:text-lg">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-[#1677FF] transition-transform duration-200",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 text-sm leading-relaxed text-[#C5CBD3]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
