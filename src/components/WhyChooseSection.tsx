import {
  Sparkles,
  FlaskConical,
  Users,
  BadgeIndianRupee,
  ShieldCheck,
} from "lucide-react";
import { Reveal, SectionHeading } from "./MotionPrimitives";

const REASONS = [
  {
    icon: Sparkles,
    title: "Professional Cleaning",
    description:
      "Multi-stage RO-water pre-rinse, dual-bucket microfiber contact washing, and zero-swirl drying inside enclosed bays.",
  },
  {
    icon: FlaskConical,
    title: "Premium Products",
    description:
      "Only pH-neutral shampoos, iron decomposers, breathable leather conditioners, and certified 9H SiO2 nano-coatings.",
  },
  {
    icon: Users,
    title: "Experienced Staff",
    description:
      "Trained detailing technicians experienced with soft Japanese clear coats, German lacquer, PPF wraps, and exotic cabins.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Affordable Pricing",
    description:
      "Fair, published vehicle-tier rates with zero surprise add-ons. Calculate your exact quote before stepping into the bay.",
  },
  {
    icon: ShieldCheck,
    title: "Customer Satisfaction",
    description:
      "Final LED paint walkthrough before handover and live digital booking tracking so you stay informed at every stage.",
  },
];

export function WhyChooseSection() {
  return (
    <section className="border-b border-[#2A303A] bg-[#15181E] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Why Choose Us"
          title="Standards designed for discerning owners."
          description="Five disciplined pillars behind every vehicle that rolls out under our overhead inspection lights."
        />

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
          {REASONS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={idx * 0.05}>
                <div className="flex h-full flex-col rounded-xl border border-[#2A303A] bg-[#101114] p-6 transition-colors hover:border-[#1677FF]/50">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#2A303A] bg-[#1C2027]">
                    <Icon className="h-5 w-5 text-[#1677FF]" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#8F98A6]">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
