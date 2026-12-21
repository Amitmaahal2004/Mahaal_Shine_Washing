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
        className={`mb-3 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.24em] text-[#1677FF] uppercase ${
          align === "center" ? "justify-center" : ""
        }`}
      >
        <span className="h-px w-6 bg-[#1677FF]" />
        {eyebrow}
      </div>
      <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-sm leading-relaxed text-[#C5CBD3] sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
