import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Reveal, SectionHeading } from "./MotionPrimitives";

const HIGHLIGHTS = [
  "Temperature-controlled dust-free coating bays",
  "Calibrated daylight LED paint inspection",
  "Strict two-bucket scratch-free wash protocol",
  "Transparent pricing across Hatchback, Sedan, SUV & Luxury",
];

const STATS = [
  { value: "4,800+", label: "Vehicles Detailed" },
  { value: "4.9 / 5", label: "Owner Rating" },
  { value: "100%", label: "RO-Filtered Water" },
  { value: "9H", label: "Certified Ceramic" },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="border-b border-[#2A303A] bg-[#101114] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-xl border border-[#2A303A] bg-[#1C2027]">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/images/studio-wide.jpg"
                  alt="Dual LED-illuminated detailing bays at Maahal SYNDICATE"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between border-t border-[#2A303A] bg-[#15181E] px-5 py-3.5 text-xs">
                <span className="font-medium tracking-[0.16em] text-[#C5CBD3] uppercase">
                  Dual-Bay Architectural Studio
                </span>
                <span className="text-[#1677FF] font-semibold">Open Daily</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <SectionHeading
              eyebrow="About Maahal Syndicate"
              title="Built like a motorsport studio, not a roadside wash."
              description="Every surface on a modern vehicle—soft clear coat, perforated leather, anodized trim, carbon fiber, and PPF—demands dedicated chemistry and disciplined technique. Maahal SYNDICATE replaces rushed washes with repeatable studio craft."
            />

            <ul className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-[#C5CBD3]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1677FF]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#2A303A] pt-8 sm:grid-cols-4">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <div className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs text-[#8F98A6]">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-9">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1677FF] transition-colors hover:text-[#2C86FF]"
              >
                Reserve a bay inspection
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
