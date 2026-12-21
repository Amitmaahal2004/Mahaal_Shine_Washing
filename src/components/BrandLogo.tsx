import Link from "next/link";
import { cn } from "@/lib/format";

export function BrandLogo({
  className,
  href = "/",
  compact = false,
}: {
  className?: string;
  href?: string;
  compact?: boolean;
}) {
  const content = (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2A303A] bg-[#1C2027]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-white"
        >
          <path
            d="M3 18L7.5 6H10.5L12 11.2L13.5 6H16.5L21 18H18.1L15 9.8L13.1 16H10.9L9 9.8L5.9 18H3Z"
            fill="currentColor"
          />
          <rect x="8" y="20" width="8" height="1.8" rx="0.9" fill="#1677FF" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[17px] font-bold tracking-[-0.02em] text-white">
            Maahal{" "}
            <span className="font-medium tracking-[0.18em] text-[#C5CBD3] text-[12px] uppercase">
              SYNDICATE
            </span>
          </span>
          <span className="mt-1 text-[10px] font-medium tracking-[0.22em] text-[#8F98A6] uppercase">
            Detailing Studio
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="Maahal SYNDICATE Home" className="focus:outline-none">
      {content}
    </Link>
  );
}
