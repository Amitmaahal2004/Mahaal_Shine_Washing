import Link from "next/link";
import { ArrowLeft, CalendarCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-bg-primary px-6 text-center">
      <div className="absolute top-6 right-6">
        <ThemeToggle compact />
      </div>
      <div className="mb-4 text-xs font-semibold tracking-[0.28em] text-accent uppercase">
        Error 404 • Bay Not Found
      </div>
      <h1 className="font-display text-4xl font-semibold tracking-tight text-fg-primary sm:text-6xl">
        Wrong turn at the studio.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-fg-secondary sm:text-base">
        The page you&apos;re looking for has moved or doesn&apos;t exist. Head back to the
        showroom floor or reserve your detailing bay directly.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-5 py-3 text-sm font-medium text-fg-primary transition-colors hover:border-hairline-strong hover:bg-surface-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
        >
          <CalendarCheck className="h-4 w-4" />
          Book Your Wash
        </Link>
      </div>
    </main>
  );
}
