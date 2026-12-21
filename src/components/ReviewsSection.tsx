import { Star, Quote } from "lucide-react";
import { Reveal, SectionHeading } from "./MotionPrimitives";

export interface TestimonialViewItem {
  id: string;
  customerName: string;
  vehicle: string;
  serviceName: string | null;
  rating: number;
  quote: string;
}

export function ReviewsSection({
  testimonials,
}: {
  testimonials: TestimonialViewItem[];
}) {
  const avg =
    testimonials.length > 0
      ? (
          testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length
        ).toFixed(1)
      : "5.0";

  return (
    <section
      id="reviews"
      className="border-b border-[#2A303A] bg-[#15181E] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Customer Reviews"
            title="Trusted by daily drivers and collectors."
            description="Verified studio feedback from owners who bring their sedans, SUVs, and performance cars back every month."
          />

          <div className="inline-flex shrink-0 items-center gap-4 rounded-xl border border-[#2A303A] bg-[#101114] px-5 py-3.5">
            <div className="font-display text-3xl font-bold text-white">{avg}</div>
            <div>
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <div className="mt-1 text-[11px] text-[#8F98A6]">
                {testimonials.length} Verified Reviews
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item, idx) => (
            <Reveal key={item.id} delay={(idx % 3) * 0.06}>
              <article className="flex h-full flex-col rounded-xl border border-[#2A303A] bg-[#101114] p-7">
                <div className="flex items-center justify-between">
                  <div
                    className="flex items-center gap-0.5 text-amber-400"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < item.rating ? "fill-current" : "text-[#2A303A]"
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-[#2A303A]" />
                </div>

                <p className="mt-5 flex-1 text-sm leading-relaxed text-[#C5CBD3]">
                  &ldquo;{item.quote}&rdquo;
                </p>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#2A303A] pt-5">
                  <div>
                    <div className="font-display text-sm font-semibold text-white">
                      {item.customerName}
                    </div>
                    <div className="text-xs text-[#8F98A6]">{item.vehicle}</div>
                  </div>
                  {item.serviceName && (
                    <span className="shrink-0 rounded border border-[#2A303A] bg-[#1C2027] px-2.5 py-1 text-[10px] font-medium text-[#C5CBD3]">
                      {item.serviceName}
                    </span>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
