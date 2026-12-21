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
      className="border-b border-hairline bg-bg-secondary py-16 sm:py-20 lg:py-28"
    >
      <div className="site-container">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Customer Reviews"
            title="Trusted by daily drivers and collectors."
            description="Verified studio feedback from owners who bring their sedans, SUVs, and performance cars back every month."
          />

          <div className="pahadi-jewel-panel inline-flex shrink-0 items-center gap-4 self-start rounded-2xl border border-banner-border px-6 py-4 elevated-shadow sm:self-auto">
            <div className="font-display text-3xl font-bold text-banner-gold">{avg}</div>
            <div>
              <div className="flex items-center gap-0.5 text-banner-gold">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <div className="mt-1 text-[11px] text-banner-fg-secondary">
                {testimonials.length} Verified Reviews
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {testimonials.map((item, idx) => (
            <Reveal key={item.id} delay={(idx % 4) * 0.06}>
              <article className="flex h-full flex-col rounded-xl border border-hairline bg-surface-alt p-6 surface-shadow sm:p-7">
                <div className="flex items-center justify-between">
                  <div
                    className="flex items-center gap-0.5 text-star-filled"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < item.rating ? "fill-current" : "text-star-empty"
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-hairline-strong" />
                </div>

                <p className="mt-5 flex-1 text-sm leading-relaxed text-fg-secondary">
                  &ldquo;{item.quote}&rdquo;
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
                  <div>
                    <div className="font-display text-sm font-semibold text-fg-primary">
                      {item.customerName}
                    </div>
                    <div className="text-xs text-fg-muted">{item.vehicle}</div>
                  </div>
                  {item.serviceName && (
                    <span className="shrink-0 rounded border border-hairline bg-surface-elevated px-2.5 py-1 text-[10px] font-medium text-fg-secondary">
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
