"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export const AUTOMOTIVE_EASE = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, delay, ease: AUTOMOTIVE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={
        align === "center"
          ? "mx-auto max-w-2xl text-center"
          : "max-w-2xl"
      }
    >
      <div
        className={`mb-3 inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.24em] text-accent-text uppercase ${
          align === "center" ? "justify-center" : ""
        }`}
      >
        <span
          className="h-2 w-2 shrink-0 rotate-45"
          style={{
            backgroundImage:
              "linear-gradient(135deg, var(--brass-bright) 0%, var(--accent) 100%)",
          }}
        />
        <span
          className="h-[2px] w-7 shrink-0 rounded-full"
          style={{
            backgroundImage:
              "linear-gradient(90deg, var(--heritage-bright) 0%, var(--accent) 55%, var(--brass-bright) 100%)",
          }}
        />
        {eyebrow}
      </div>
      <h2 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.02em] text-fg-primary">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-sm leading-relaxed text-fg-secondary sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
