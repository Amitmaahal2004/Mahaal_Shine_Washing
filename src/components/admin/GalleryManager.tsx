"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Trash2, X, Loader2, Upload, Pencil, AlertCircle } from "lucide-react";
import { DEFAULT_IMAGES } from "@/lib/constants";

interface GalleryRow {
  id: string;
  title: string;
  caption: string | null;
  category: string;
  mediaType: string;
  imageUrl: string;
  afterImageUrl: string | null;
  videoUrl: string | null;
  vehicleLabel: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

const EMPTY_GALLERY = {
  title: "",
  caption: "",
  category: "DETAILING",
  mediaType: "IMAGE",
  imageUrl: DEFAULT_IMAGES[1],
  afterImageUrl: "",
  videoUrl: "",
  vehicleLabel: "",
  isFeatured: false,
  isActive: true,
  sortOrder: 10,
};

export function GalleryManager() {
  const [items, setItems] = useState<GalleryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | "NEW" | null>(null);
  const [form, setForm] = useState(EMPTY_GALLERY);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/gallery", { cache: "no-store" });
      const data = await res.json();
      setItems(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/gallery", { cache: "no-store" });
        const data = await res.json();
        if (active) setItems(data.items ?? []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleUpload = async (file: File, field: "imageUrl" | "afterImageUrl") => {
    setUploadingField(field);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Upload failed.");
        return;
      }
      setForm((prev) => ({ ...prev, [field]: data.url }));
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url =
        editingId === "NEW" ? "/api/admin/gallery" : `/api/admin/gallery/${editingId}`;
      const method = editingId === "NEW" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          afterImageUrl: form.afterImageUrl || null,
          videoUrl: form.videoUrl || null,
          caption: form.caption || null,
          vehicleLabel: form.vehicleLabel || null,
          sortOrder: Number(form.sortOrder),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Save failed.");
        return;
      }
      setEditingId(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this gallery item?")) return;
    const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-[#1677FF] uppercase">
            Showcase Media
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Gallery Manager
          </h1>
          <p className="mt-1 text-sm text-[#8F98A6]">
            Upload detailing photos, Before &amp; After sliders, and studio video reels.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({ ...EMPTY_GALLERY, sortOrder: items.length + 1 });
            setEditingId("NEW");
            setError(null);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2C86FF]"
        >
          <Plus className="h-4 w-4" />
          Add Media
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-[#8F98A6]">
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#1677FF]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-xl border border-[#2A303A] bg-[#15181E]"
            >
              <div className="relative aspect-[16/10] w-full bg-[#101114]">
                <Image
                  src={item.afterImageUrl ?? item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="400px"
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 rounded bg-[#101114]/90 px-2.5 py-1 text-[10px] font-semibold text-[#1677FF] uppercase">
                  {item.mediaType.replace("_", " ")}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-display text-sm font-semibold text-white truncate">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#8F98A6] truncate">
                  {item.vehicleLabel ?? item.category}
                </p>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setForm({
                        title: item.title,
                        caption: item.caption ?? "",
                        category: item.category,
                        mediaType: item.mediaType,
                        imageUrl: item.imageUrl,
                        afterImageUrl: item.afterImageUrl ?? "",
                        videoUrl: item.videoUrl ?? "",
                        vehicleLabel: item.vehicleLabel ?? "",
                        isFeatured: item.isFeatured,
                        isActive: item.isActive,
                        sortOrder: item.sortOrder,
                      });
                      setEditingId(item.id);
                    }}
                    className="rounded-lg border border-[#2A303A] p-2 text-[#C5CBD3] hover:border-[#1677FF]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg border border-[#2A303A] p-2 text-[#8F98A6] hover:border-rose-500/50 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#2A303A] bg-[#15181E] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#2A303A] pb-4">
              <h2 className="font-display text-lg font-bold text-white">
                {editingId === "NEW" ? "Add Gallery Item" : "Edit Gallery Item"}
              </h2>
              <button type="button" onClick={() => setEditingId(null)}>
                <X className="h-4 w-4 text-[#C5CBD3]" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-[#C5CBD3]">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                  >
                    <option value="BEFORE_AFTER">Before &amp; After</option>
                    <option value="DETAILING">Detailing</option>
                    <option value="STUDIO">Studio</option>
                    <option value="VIDEO">Video</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#C5CBD3]">Media Type</label>
                  <select
                    value={form.mediaType}
                    onChange={(e) => setForm({ ...form, mediaType: e.target.value })}
                    className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                  >
                    <option value="IMAGE">Image</option>
                    <option value="BEFORE_AFTER">Before &amp; After Pair</option>
                    <option value="VIDEO">Video</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">
                  {form.mediaType === "BEFORE_AFTER" ? "Before Image URL" : "Image / Poster URL"}
                </label>
                <div className="flex gap-2">
                  <input
                    required
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="flex-1 rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#2A303A] bg-[#1C2027] px-3 py-2 text-xs text-white">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === "imageUrl" ? "..." : "Upload"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUpload(f, "imageUrl");
                      }}
                    />
                  </label>
                </div>
              </div>
              {form.mediaType === "BEFORE_AFTER" && (
                <div>
                  <label className="mb-1 block text-xs text-[#C5CBD3]">After Image URL</label>
                  <div className="flex gap-2">
                    <input
                      value={form.afterImageUrl}
                      onChange={(e) => setForm({ ...form, afterImageUrl: e.target.value })}
                      className="flex-1 rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#2A303A] bg-[#1C2027] px-3 py-2 text-xs text-white">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingField === "afterImageUrl" ? "..." : "Upload"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUpload(f, "afterImageUrl");
                        }}
                      />
                    </label>
                  </div>
                </div>
              )}
              {form.mediaType === "VIDEO" && (
                <div>
                  <label className="mb-1 block text-xs text-[#C5CBD3]">
                    Video URL (YouTube or direct MP4)
                  </label>
                  <input
                    value={form.videoUrl}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Vehicle Label</label>
                <input
                  value={form.vehicleLabel}
                  onChange={(e) => setForm({ ...form, vehicleLabel: e.target.value })}
                  placeholder="e.g., Porsche Panamera • Jet Black"
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C5CBD3]">Caption</label>
                <textarea
                  rows={2}
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                  className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3 py-2 text-sm text-white"
                />
              </div>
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
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
