"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Star, Pencil, X, Loader2 } from "lucide-react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useToast } from "@/components/ui/ToastProvider";

interface ReviewRow {
  id: string;
  customerName: string;
  vehicle: string;
  serviceName: string | null;
  rating: number;
  quote: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

const EMPTY_REVIEW = {
  customerName: "",
  vehicle: "",
  serviceName: "",
  rating: 5,
  quote: "",
  isFeatured: true,
  isActive: true,
  sortOrder: 10,
};

export function TestimonialsManager() {
  const toast = useToast();
  const [items, setItems] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | "NEW" | null>(null);
  const [form, setForm] = useState(EMPTY_REVIEW);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/testimonials", { cache: "no-store" });
      const data = await res.json();
      setItems(data.testimonials ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/testimonials", { cache: "no-store" });
        const data = await res.json();
        if (active) setItems(data.testimonials ?? []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url =
        editingId === "NEW"
          ? "/api/admin/testimonials"
          : `/api/admin/testimonials/${editingId}`;
      const method = editingId === "NEW" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          serviceName: form.serviceName || null,
          rating: Number(form.rating),
          sortOrder: Number(form.sortOrder),
        }),
      });
      if (res.ok) {
        setEditingId(null);
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/admin/testimonials/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Testimonial removed");
      setDeleteId(null);
      await load();
    } else {
      toast.error("Delete failed", "You may lack permission to delete testimonials.");
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            Social Proof
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
            Customer Testimonials
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({ ...EMPTY_REVIEW, sortOrder: items.length + 1 });
            setEditingId("NEW");
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-on-accent hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          Add Review
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col rounded-xl border border-hairline bg-surface p-5 surface-shadow sm:p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5 text-star-filled">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < item.rating ? "fill-current" : "text-star-empty"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setForm({
                        customerName: item.customerName,
                        vehicle: item.vehicle,
                        serviceName: item.serviceName ?? "",
                        rating: item.rating,
                        quote: item.quote,
                        isFeatured: item.isFeatured,
                        isActive: item.isActive,
                        sortOrder: item.sortOrder,
                      });
                      setEditingId(item.id);
                    }}
                    className="rounded border border-hairline p-1.5 text-fg-secondary hover:border-accent hover:text-fg-primary"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded border border-hairline p-1.5 text-fg-muted hover:border-danger-border hover:text-danger-fg"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm text-fg-secondary">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-xs">
                <span className="font-semibold text-fg-primary">
                  {item.customerName} &bull;{" "}
                  <span className="font-normal text-fg-muted">{item.vehicle}</span>
                </span>
                {item.serviceName && (
                  <span className="text-accent-text">{item.serviceName}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {editingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-hairline bg-surface p-5 elevated-shadow sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-display text-lg font-bold text-fg-primary">
                {editingId === "NEW" ? "Add Testimonial" : "Edit Testimonial"}
              </h2>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-lg border border-hairline p-1.5 text-fg-secondary hover:text-fg-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-fg-secondary">Customer Name</label>
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="w-full rounded-lg border border-hairline bg-surface-input px-3 py-2 text-sm text-fg-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-fg-secondary">Vehicle</label>
                  <input
                    required
                    value={form.vehicle}
                    onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                    className="w-full rounded-lg border border-hairline bg-surface-input px-3 py-2 text-sm text-fg-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-fg-secondary">Service</label>
                  <input
                    value={form.serviceName}
                    onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
                    className="w-full rounded-lg border border-hairline bg-surface-input px-3 py-2 text-sm text-fg-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-fg-secondary">Rating</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full rounded-lg border border-hairline bg-surface-input px-3 py-2 text-sm text-fg-primary"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Review Quote</label>
                <textarea
                  rows={4}
                  required
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3 py-2 text-sm text-fg-primary"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-fg-secondary">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Visible on website
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-lg border border-hairline px-4 py-2 text-xs font-medium text-fg-secondary hover:text-fg-primary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Review
              </button>
            </div>
          </form>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Testimonial?"
        message="Remove this customer review from the public website?"
        confirmLabel="Delete Review"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
