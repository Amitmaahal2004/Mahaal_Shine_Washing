"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/format";

interface ThemeToggleProps {
  className?: string;
  compact?: boolean;
  showLabel?: boolean;
}

export function ThemeToggle({
  className,
  compact = false,
  showLabel = false,
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      suppressHydrationWarning
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-hairline bg-surface text-fg-secondary transition-colors hover:border-hairline-strong hover:bg-surface-hover hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        compact ? "h-9 w-9 sm:h-10 sm:w-10" : "h-10 px-3 text-xs font-medium",
        className
      )}
    >
      {/* CSS-driven icon swap avoids any hydration flash on persisted dark theme */}
      <Moon className="h-4 w-4 text-accent-text dark:hidden" aria-hidden="true" />
      <Sun className="hidden h-4 w-4 text-brass dark:block" aria-hidden="true" />
      {showLabel && (
        <>
          <span className="dark:hidden">Dark</span>
          <span className="hidden dark:inline">Light</span>
        </>
      )}
    </button>
  );
}
