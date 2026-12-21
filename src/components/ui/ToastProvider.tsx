"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/format";

export type ToastTone = "success" | "error" | "warning" | "info";

interface ToastItem {
  id: string;
  tone: ToastTone;
  title: string;
  message?: string;
}

interface ToastContextValue {
  toast: (params: { tone?: ToastTone; title: string; message?: string }) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toast: () => {},
      success: () => {},
      error: () => {},
      info: () => {},
      warning: () => {},
    };
  }
  return ctx;
}

const TONE_STYLES: Record<ToastTone, { box: string; icon: typeof CheckCircle2; iconClass: string }> = {
  success: {
    box: "border-success-border bg-surface text-fg-primary",
    icon: CheckCircle2,
    iconClass: "text-success-fg",
  },
  error: {
    box: "border-danger-border bg-surface text-fg-primary",
    icon: AlertCircle,
    iconClass: "text-danger-fg",
  },
  warning: {
    box: "border-warning-border bg-surface text-fg-primary",
    icon: AlertTriangle,
    iconClass: "text-warning-fg",
  },
  info: {
    box: "border-accent-border bg-surface text-fg-primary",
    icon: Info,
    iconClass: "text-accent-text",
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({ tone = "info", title, message }: { tone?: ToastTone; title: string; message?: string }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setItems((prev) => [...prev.slice(-4), { id, tone, title, message }]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  const success = useCallback(
    (title: string, message?: string) => toast({ tone: "success", title, message }),
    [toast]
  );
  const error = useCallback(
    (title: string, message?: string) => toast({ tone: "error", title, message }),
    [toast]
  );
  const info = useCallback(
    (title: string, message?: string) => toast({ tone: "info", title, message }),
    [toast]
  );
  const warning = useCallback(
    (title: string, message?: string) => toast({ tone: "warning", title, message }),
    [toast]
  );

  const value = useMemo<ToastContextValue>(
    () => ({ toast, success, error, info, warning }),
    [toast, success, error, info, warning]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 bottom-20 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 lg:bottom-6"
      >
        {items.map((item) => {
          const meta = TONE_STYLES[item.tone];
          const Icon = meta.icon;
          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-xl border p-4 elevated-shadow",
                meta.box
              )}
            >
              <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", meta.iconClass)} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-fg-primary">{item.title}</div>
                {item.message && (
                  <p className="mt-0.5 text-xs leading-relaxed text-fg-secondary">
                    {item.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="rounded p-1 text-fg-muted hover:bg-surface-hover hover:text-fg-primary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
