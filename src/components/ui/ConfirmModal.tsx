"use client";

import { Loader2, AlertTriangle, X } from "lucide-react";

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "warning" | "primary";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  const confirmClass =
    tone === "danger"
      ? "bg-danger text-on-accent hover:brightness-110"
      : tone === "warning"
      ? "bg-warning text-on-warning hover:bg-warning-hover"
      : "btn-pahadi";

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={() => !loading && onCancel()}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-hairline bg-surface elevated-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pahadi-trim-bar w-full" aria-hidden="true" />
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  tone === "danger"
                    ? "border-danger-border bg-danger-soft text-danger-fg"
                    : tone === "warning"
                    ? "border-warning-border bg-warning-soft text-warning-fg"
                    : "border-accent-border bg-accent-soft text-accent-text"
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h3
                id="confirm-modal-title"
                className="font-display text-lg font-bold text-fg-primary"
              >
                {title}
              </h3>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              aria-label="Close modal"
              className="rounded-lg border border-hairline p-1.5 text-fg-muted hover:text-fg-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-fg-secondary">{message}</p>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="rounded-lg border border-hairline bg-surface-input px-4 py-2 text-xs font-semibold text-fg-secondary hover:border-hairline-strong hover:text-fg-primary disabled:opacity-50"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all disabled:opacity-60 ${confirmClass}`}
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
