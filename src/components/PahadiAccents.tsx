import { cn } from "@/lib/format";

/**
 * Repeating geometric Kullu / Aipan-inspired border band.
 * Renders crisp SVG diamonds & chevrons powered strictly by CSS theme variables.
 */
export function KulluBand({
  className,
  height = 12,
  idSuffix = "main",
}: {
  className?: string;
  height?: number;
  idSuffix?: string;
}) {
  const patternId = `kullu-weave-${idSuffix}`;
  return (
    <div
      className={cn("w-full overflow-hidden leading-none select-none", className)}
      style={{ height }}
      aria-hidden="true"
    >
      <svg
        width="100%"
        height={height}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <defs>
          <pattern
            id={patternId}
            width="48"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <rect width="48" height="12" fill="var(--banner-bg)" />
            {/* Alternating Kullu chevrons */}
            <polygon points="0,12 12,0 24,12" fill="var(--heritage)" />
            <polygon points="24,12 36,0 48,12" fill="var(--accent)" />
            {/* Center woven diamonds */}
            <polygon points="12,3 17,6 12,9 7,6" fill="var(--brass-bright)" />
            <polygon points="36,3 41,6 36,9 31,6" fill="var(--banner-fg)" />
            {/* Precision joining dots */}
            <circle cx="24" cy="3" r="1.4" fill="var(--brass-bright)" />
            <circle cx="0" cy="3" r="1.4" fill="var(--banner-accent)" />
            <circle cx="48" cy="3" r="1.4" fill="var(--banner-accent)" />
          </pattern>
        </defs>
        <rect width="100%" height={height} fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

/**
 * Sleek layered Himalayan peak silhouette divider between sections.
 * Blends seamlessly into the target fill color variable on both Light and Dark themes.
 */
export function MountainSilhouette({
  fill = "var(--bg-primary)",
  className,
  height = 72,
}: {
  fill?: string;
  className?: string;
  height?: number;
}) {
  return (
    <div
      className={cn("pointer-events-none w-full overflow-hidden leading-none select-none", className)}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1920 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="block w-full"
        style={{ height }}
      >
        {/* Distant mist ridge */}
        <path
          d="M0 120V78L125 48L240 72L390 22L530 68L685 38L835 76L985 12L1150 66L1315 30L1480 70L1640 24L1795 66L1920 42V120H0Z"
          fill="var(--heritage-bright)"
          fillOpacity="0.22"
        />
        {/* Mid accent ridge */}
        <path
          d="M0 120V86L160 60L300 84L470 42L620 82L780 54L925 88L1085 36L1230 82L1395 48L1550 86L1730 44L1855 76L1920 62V120H0Z"
          fill="var(--accent)"
          fillOpacity="0.18"
        />
        {/* Foreground canvas ridge */}
        <path
          d="M0 120V96L190 74L345 98L520 64L700 98L880 72L1040 100L1215 62L1385 96L1575 68L1755 96L1920 74V120H0Z"
          fill={fill}
        />
        {/* Subtle Kesar golden crest line */}
        <path
          d="M390 22L530 68L685 38L835 76L985 12L1150 66L1315 30L1480 70L1640 24"
          stroke="var(--brass-bright)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
