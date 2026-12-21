"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Star, Pencil, X, Loader2 } from "lucide-react";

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
  const [items, setItems] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | "NEW" | null>(null);
  const [form, setForm] = useState(EMPTY_REVIEW);
  const [saving, setSaving] = useState(false);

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

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this testimonial?")) return;
    const res = await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-[#1677FF] uppercase">
            Social Proof
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Customer Testimonials
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({ ...EMPTY_REVIEW, sortOrder: items.length + 1 });
            setEditingId("NEW");
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-4 py-2.5 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Add Review
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#1677FF]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col rounded-xl border border-[#2A303A] bg-[#15181E] p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < item.rating ? "fill-current" : "text-[#2A303A]"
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
                    className="rounded border border-[#2A303A] p-1.5 text-[#C5CBD3]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded border border-[#2A303A] p-1.5 text-[#8F98A6] hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm text-[#C5CBD3]">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-[#2A303A] pt-3 text-xs">
                <span className="font-semibold text-white">
                  {item.customerName} &bull;{" "}
                  <span className="font-normal text-[#8F98A6]">{item.vehicle}</span>
                </span>
                {item.serviceName && (
                  <span className="text-[#1677FF]">{item.serviceName}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {editingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl border border-[#2A303A] bg-[#15181E] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#2A303A] pb-4">
              <h2 className="font-display text-lg font-bold text-white">
                {editingId === "NEW" ? "Add Testimonial" : "Edit Testimonial"}
              </h2>
              <button type="button" onClick={() => setEditingId(null)}>
                <X className="h-4 w-4 text-[#C5CBD3]" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-[#C5CBD3]">Customer Name</label>
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#C5CBD3]">Vehicle</label>
                  <input
                    required
                    value={form.vehicle}
                    onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                    className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-[#C5CBD3]">Service</label>
                  <input
                    value={form.serviceName}
                    onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
                    className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#C5CBD3]">Rating</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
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
                <label className="mb-1 block text-xs text-[#C5CBD3]">Review Quote</label>
                <textarea
                  rows={4}
                  required
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[#C5CBD3]">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Visible on website
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-[#2A303A] pt-4">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-lg border border-[#2A303A] px-4 py-2 text-xs text-[#C5CBD3]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-5 py-2 text-xs font-semibold text-white"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
