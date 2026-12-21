import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Reveal, SectionHeading } from "./MotionPrimitives";
import {
  DEFAULT_ABOUT_HIGHLIGHTS,
  DEFAULT_ABOUT_STATS,
  type AboutStatItem,
} from "@/lib/cms";

const TONE_CLASS: Record<string, string> = {
  accent: "text-accent-text",
  brass: "text-brass",
  heritage: "text-heritage-bright",
  indigo: "text-indigo-jewel",
};

export function AboutSection({
  eyebrow = "About Maahal Syndicate",
  title = "Built like a motorsport studio, powered by Pahadi pride.",
  description = "Every surface on a modern vehicle—soft clear coat, perforated leather, anodized trim, carbon fiber, and PPF—demands dedicated chemistry and disciplined technique. Maahal SYNDICATE replaces rushed washes with repeatable studio craft.",
  imageUrl = "/images/studio-wide.jpg",
  highlights = DEFAULT_ABOUT_HIGHLIGHTS,
  stats = DEFAULT_ABOUT_STATS,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  highlights?: string[];
  stats?: AboutStatItem[];
}) {
  return (
    <section
      id="about"
      className="pahadi-aurora-bg border-b border-hairline bg-bg-primary py-16 sm:py-20 lg:py-28"
    >
      <div className="site-container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-20">
          <Reveal className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-hairline bg-surface elevated-shadow">
              <div className="pahadi-trim-bar w-full" aria-hidden="true" />
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={imageUrl || "/images/studio-wide.jpg"}
                  alt="Dual LED-illuminated detailing bays at Maahal SYNDICATE"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="pahadi-jewel-panel flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-xs">
                <span className="font-semibold tracking-[0.16em] text-banner-fg uppercase">
                  Dual-Bay Himalayan Studio
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-banner-gold/40 bg-banner-gold/15 px-3 py-1 font-semibold text-banner-gold">
                  Open Daily
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <SectionHeading eyebrow={eyebrow} title={title} description={description} />

            <ul className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-fg-secondary"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-heritage-bright" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((stat, idx) => {
                const fallbackTone = ["text-accent-text", "text-brass", "text-heritage-bright", "text-indigo-jewel"][idx % 4];
                const toneClass = (stat.tone && TONE_CLASS[stat.tone]) || fallbackTone;
                return (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-hairline bg-surface p-4 surface-shadow"
                  >
                    <div className={`font-display text-2xl font-bold sm:text-3xl ${toneClass}`}>
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs font-medium text-fg-muted">{stat.label}</div>
                  </div>
                );
              })}
            </div>

            <div className="mt-9">
              <Link
                href="/book"
                className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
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
