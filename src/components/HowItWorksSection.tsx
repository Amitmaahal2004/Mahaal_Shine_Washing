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
    <section className="border-b border-[#2A303A] bg-[#101114] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="How It Works"
            title="Reserved in four simple steps."
            description="No phone tag, no showroom queues. Lock a dedicated studio bay in under 30 seconds."
          />
          <Link
            href="/book"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#1677FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF]"
          >
            Start Booking
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative mt-14">
          {/* Desktop precision track */}
          <div
            className="pointer-events-none absolute top-7 right-8 left-8 hidden h-px bg-[#2A303A] lg:block"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.number} delay={idx * 0.07}>
                  <div className="relative">
                    <div className="relative z-10 flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#2A303A] bg-[#1C2027]">
                        <Icon className="h-5 w-5 text-[#1677FF]" />
                      </div>
                      <span className="font-display text-xs font-semibold tracking-[0.2em] text-[#8F98A6]">
                        STEP {step.number}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-semibold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#8F98A6]">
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
