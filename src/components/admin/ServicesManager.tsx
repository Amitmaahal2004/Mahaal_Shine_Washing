"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Upload, AlertCircle } from "lucide-react";
import { DEFAULT_IMAGES } from "@/lib/constants";
import { cn, formatCurrency, formatDuration } from "@/lib/format";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useToast } from "@/components/ui/ToastProvider";

interface ServiceRecord {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  imageUrl: string;
  durationMinutes: number;
  highlightsList: string[];
  priceHatchback: number;
  priceSedan: number;
  priceSuv: number;
  priceLuxury: number;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

const EMPTY_FORM = {
  name: "",
  shortDescription: "",
  description: "",
  category: "WASH",
  imageUrl: DEFAULT_IMAGES[0],
  durationMinutes: 60,
  highlightsText: "",
  priceHatchback: 599,
  priceSedan: 799,
  priceSuv: 999,
  priceLuxury: 1499,
  isFeatured: false,
  isActive: true,
  sortOrder: 10,
};

export function ServicesManager({
  currencySymbol,
  currencyCode,
}: {
  currencySymbol: string;
  currencyCode: string;
}) {
  const toast = useToast();
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | "NEW" | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/services", { cache: "no-store" });
      const data = await res.json();
      setServices(data.services ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/services", { cache: "no-store" });
        const data = await res.json();
        if (active) setServices(data.services ?? []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const openNew = () => {
    setForm({ ...EMPTY_FORM, sortOrder: services.length + 1 });
    setEditingId("NEW");
    setError(null);
  };

  const openEdit = (s: ServiceRecord) => {
    setForm({
      name: s.name,
      shortDescription: s.shortDescription,
      description: s.description,
      category: s.category,
      imageUrl: s.imageUrl,
      durationMinutes: s.durationMinutes,
      highlightsText: s.highlightsList.join("\n"),
      priceHatchback: s.priceHatchback,
      priceSedan: s.priceSedan,
      priceSuv: s.priceSuv,
      priceLuxury: s.priceLuxury,
      isFeatured: s.isFeatured,
      isActive: s.isActive,
      sortOrder: s.sortOrder,
    });
    setEditingId(s.id);
    setError(null);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Image upload failed.");
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: data.url }));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      name: form.name,
      shortDescription: form.shortDescription,
      description: form.description,
      category: form.category,
      imageUrl: form.imageUrl,
      durationMinutes: Number(form.durationMinutes),
      highlights: form.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      priceHatchback: Number(form.priceHatchback),
      priceSedan: Number(form.priceSedan),
      priceSuv: Number(form.priceSuv),
      priceLuxury: Number(form.priceLuxury),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder),
    };

    try {
      const url =
        editingId === "NEW"
          ? "/api/admin/services"
          : `/api/admin/services/${editingId}`;
      const method = editingId === "NEW" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save service.");
        return;
      }
      setEditingId(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string, name: string) => {
    setDeleteTarget({ id, name });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    const res = await fetch(`/api/admin/services/${deleteTarget.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data.error ?? "Could not delete service.";
      setError(msg);
      toast.error("Delete failed", msg);
      setDeleteTarget(null);
      return;
    }
    toast.success("Service deleted", deleteTarget.name);
    setDeleteTarget(null);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            Dynamic Service Catalog
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
            Services &amp; Pricing
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Update service descriptions, durations, and vehicle-tier rates instantly.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-on-accent hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          Add Service
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger-fg">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-hairline bg-surface surface-shadow">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-surface-elevated/80 tracking-wider text-fg-secondary uppercase">
                <th className="px-5 py-3.5">Service</th>
                <th className="px-3 py-3.5">Category</th>
                <th className="px-3 py-3.5 text-right">Hatchback</th>
                <th className="px-3 py-3.5 text-right">Sedan</th>
                <th className="px-3 py-3.5 text-right">SUV</th>
                <th className="px-3 py-3.5 text-right">Luxury</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-fg-muted">
                    Loading services...
                  </td>
                </tr>
              ) : (
                services.map((s) => (
                  <tr key={s.id} className="hover:bg-surface-hover/40">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-fg-primary">{s.name}</div>
                      <div className="text-fg-muted">
                        {formatDuration(s.durationMinutes)}
                      </div>
                    </td>
                    <td className="px-3 py-4 text-fg-secondary">{s.category}</td>
                    <td className="whitespace-nowrap px-3 py-4 text-right font-mono text-fg-secondary">
                      {formatCurrency(s.priceHatchback, currencySymbol, currencyCode)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-right font-mono text-fg-secondary">
                      {formatCurrency(s.priceSedan, currencySymbol, currencyCode)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-right font-mono text-fg-secondary">
                      {formatCurrency(s.priceSuv, currencySymbol, currencyCode)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-right font-mono font-semibold text-fg-primary">
                      {formatCurrency(s.priceLuxury, currencySymbol, currencyCode)}
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                          s.isActive
                            ? "border-success-border bg-success-soft text-success-fg"
                            : "border-hairline bg-surface-elevated text-fg-muted"
                        )}
                      >
                        {s.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(s)}
                          className="rounded-lg border border-hairline p-2 text-fg-secondary hover:border-accent hover:text-fg-primary"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(s.id, s.name)}
                          className="rounded-lg border border-hairline p-2 text-fg-muted hover:border-danger-border hover:text-danger-fg"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-hairline bg-surface p-5 elevated-shadow sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-display text-xl font-bold text-fg-primary">
                {editingId === "NEW" ? "Add New Service" : "Edit Service"}
              </h2>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-lg border border-hairline p-2 text-fg-secondary hover:text-fg-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-fg-secondary">Service Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                >
                  <option value="WASH">Signature Wash</option>
                  <option value="INTERIOR">Interior Care</option>
                  <option value="DETAILING">Full Detailing</option>
                  <option value="PROTECTION">Protection</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Duration (minutes)</label>
                <input
                  type="number"
                  min={15}
                  required
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Hatchback Price ({currencySymbol})</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.priceHatchback}
                  onChange={(e) => setForm({ ...form, priceHatchback: Number(e.target.value) })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Sedan Price ({currencySymbol})</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.priceSedan}
                  onChange={(e) => setForm({ ...form, priceSedan: Number(e.target.value) })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">SUV Price ({currencySymbol})</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.priceSuv}
                  onChange={(e) => setForm({ ...form, priceSuv: Number(e.target.value) })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Luxury Price ({currencySymbol})</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.priceLuxury}
                  onChange={(e) => setForm({ ...form, priceLuxury: Number(e.target.value) })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-fg-secondary">Short Description</label>
                <input
                  required
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-fg-secondary">Full Description</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-fg-secondary">Image URL or Upload</label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    required
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="flex-1 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2.5 text-xs font-medium text-fg-primary hover:border-accent">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-fg-secondary">
                  Highlights (one per line)
                </label>
                <textarea
                  rows={4}
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                  placeholder="RO-filtered pressure pre-rinse&#10;pH-neutral snow foam"
                  className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-fg-secondary">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Mark as Popular / Featured
              </label>
              <label className="flex items-center gap-2 text-xs text-fg-secondary">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Active (visible on website)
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
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Service?"
        message={`Delete "${deleteTarget?.name}"? Services linked to existing bookings cannot be deleted.`}
        confirmLabel="Delete Service"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
