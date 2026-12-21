import Link from "next/link";
import { cn } from "@/lib/format";

export function BrandLogo({
  className,
  href = "/",
  compact = false,
  inverted = false,
}: {
  className?: string;
  href?: string;
  compact?: boolean;
  inverted?: boolean;
}) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5 sm:gap-3 select-none", className)}>
      <span
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
        style={{
          backgroundImage:
            "linear-gradient(145deg, var(--banner-bg) 0%, var(--banner-bg-2) 100%)",
          borderColor: "var(--brass-border)",
        }}
      >
        {/* Stylized Himalayan Peaks + M Monogram */}
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2.5 17.5L7.6 6.2L11.1 12.8L13.5 8.8L16.3 13.4L18.4 9.5L21.5 17.5H18.3L16.3 13.4L13.5 17.5H10.5L7.6 11.4L5.2 17.5H2.5Z"
            fill="var(--banner-fg)"
          />
          <rect x="4" y="19.5" width="7" height="2" rx="1" fill="var(--accent)" />
          <rect x="12" y="19.5" width="4.5" height="2" rx="1" fill="var(--brass-bright)" />
          <rect x="17.5" y="19.5" width="2.5" height="2" rx="1" fill="var(--heritage-bright)" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display whitespace-nowrap text-[15px] font-bold tracking-[-0.02em] sm:text-[17px]",
              inverted ? "text-banner-fg" : "text-fg-primary"
            )}
          >
            Maahal{" "}
            <span
              className={cn(
                "text-[11px] font-semibold tracking-[0.16em] uppercase sm:text-[12px] sm:tracking-[0.18em]",
                inverted ? "text-banner-gold" : "text-accent-text"
              )}
            >
              SYNDICATE
            </span>
          </span>
          <span
            className={cn(
              "mt-1 hidden text-[10px] font-medium tracking-[0.22em] uppercase min-[380px]:block",
              inverted ? "text-banner-fg-muted" : "text-fg-muted"
            )}
          >
            Himalayan Detailing Studio
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="Maahal SYNDICATE Home" className="shrink-0 focus:outline-none">
      {content}
    </Link>
  );
}
