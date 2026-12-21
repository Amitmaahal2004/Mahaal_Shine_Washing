import {
  Sparkles,
  FlaskConical,
  Users,
  BadgeIndianRupee,
  ShieldCheck,
} from "lucide-react";
import { Reveal, SectionHeading } from "./MotionPrimitives";
import { DEFAULT_WHY_CHOOSE, type WhyChooseItem } from "@/lib/cms";

const ICON_MAP = {
  sparkles: Sparkles,
  flask: FlaskConical,
  users: Users,
  badge: BadgeIndianRupee,
  shield: ShieldCheck,
} as const;

const CARD_ACCENTS = [
  { iconWrap: "border-accent-border bg-accent-soft text-accent-text", topBar: "bg-accent" },
  { iconWrap: "border-heritage-border bg-heritage-soft text-heritage-bright", topBar: "bg-heritage-bright" },
  { iconWrap: "border-brass-border bg-brass-soft text-brass", topBar: "bg-brass-bright" },
  { iconWrap: "border-progress-border bg-progress-soft text-progress-fg", topBar: "bg-progress-dot" },
  { iconWrap: "border-success-border bg-success-soft text-success-fg", topBar: "bg-success-dot" },
];

export function WhyChooseSection({
  eyebrow = "Why Choose Us",
  title = "Standards designed for discerning owners.",
  description = "Five disciplined pillars behind every vehicle that rolls out under our overhead inspection lights.",
  items = DEFAULT_WHY_CHOOSE,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: WhyChooseItem[];
}) {
  return (
    <section className="pahadi-aurora-bg border-b border-hairline bg-bg-secondary py-16 sm:py-20 lg:py-28">
      <div className="site-container">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />

        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((item, idx) => {
            const Icon = ICON_MAP[item.icon as keyof typeof ICON_MAP] ?? Sparkles;
            const style = CARD_ACCENTS[idx % CARD_ACCENTS.length];
            const isLast = idx === items.length - 1;
            return (
              <Reveal
                key={`${item.title}-${idx}`}
                delay={idx * 0.05}
                className={isLast ? "sm:col-span-2 lg:col-span-1" : ""}
              >
                <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-hairline bg-surface-alt surface-shadow transition-all duration-300 hover:-translate-y-1 hover:border-hairline-strong">
                  <div className={`h-1 w-full ${style.topBar}`} aria-hidden="true" />
                  <div className="flex flex-1 flex-col p-6">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl border ${style.iconWrap}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-semibold text-fg-primary">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
