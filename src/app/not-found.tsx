import Link from "next/link";
import { ArrowLeft, CalendarCheck } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#101114] px-6 text-center">
      <div className="mb-4 text-xs font-semibold tracking-[0.28em] text-[#1677FF] uppercase">
        Error 404 • Bay Not Found
      </div>
      <h1 className="font-display text-5xl font-semibold tracking-tight text-white sm:text-6xl">
        Wrong turn at the studio.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#C5CBD3] sm:text-base">
        The page you&apos;re looking for has moved or doesn&apos;t exist. Head back to the
        showroom floor or reserve your detailing bay directly.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-[#2A303A] bg-[#1C2027] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-[#C5CBD3]/40"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF]"
        >
          <CalendarCheck className="h-4 w-4" />
          Book Your Wash
        </Link>
      </div>
    </main>
  );
}
