import Link from "next/link";
import { Car, Sparkles, CalendarClock, CheckCircle2, ArrowRight } from "lucide-react";
import { Reveal, SectionHeading } from "./MotionPrimitives";

const STEPS = [
  {
    number: "01",
    icon: Car,
    title: "Select Your Car",
    description:
      "Enter your vehicle brand, model, and class (Hatchback, Sedan, SUV, or Luxury) for exact bay pricing.",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "Choose Washing Service",
    description:
      "Pick anything from an express Foam Wash to Deep Interior Cleaning or multi-layer Ceramic Coating.",
  },
  {
    number: "03",
    icon: CalendarClock,
    title: "Select Date & Time",
    description:
      "Check real-time bay availability powered by instant AJAX lookup and lock your preferred slot.",
  },
  {
    number: "04",
    icon: CheckCircle2,
    title: "Confirm Booking",
    description:
      "Get an instant Booking ID, WhatsApp confirmation option, and live tracking from check-in to handover.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="border-b border-hairline bg-bg-primary py-16 sm:py-20 lg:py-28">
      <div className="site-container">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="How It Works"
            title="Reserved in four simple steps."
            description="No phone tag, no showroom queues. Lock a dedicated studio bay in under 30 seconds."
          />
          <Link
            href="/book"
            className="btn-pahadi inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
          >
            Start Booking
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative mt-12 sm:mt-14">
          {/* Desktop precision tricolor track */}
          <div
            className="pointer-events-none absolute top-7 right-8 left-8 hidden h-[2px] rounded-full lg:block"
            style={{
              backgroundImage:
                "linear-gradient(90deg, var(--heritage-bright) 0%, var(--accent) 50%, var(--brass-bright) 100%)",
            }}
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.number} delay={idx * 0.07}>
                  <div className="relative">
                    <div className="relative z-10 flex items-center gap-4">
                      <div
                        className="flex h-14 w-14 items-center justify-center rounded-xl border border-banner-border text-banner-gold elevated-shadow"
                        style={{
                          backgroundImage:
                            "linear-gradient(145deg, var(--banner-bg) 0%, var(--banner-bg-2) 100%)",
                        }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-display text-xs font-semibold tracking-[0.2em] text-fg-muted">
                        STEP {step.number}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-semibold text-fg-primary">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
