"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Save, AlertCircle } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/data";

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: PublicSiteSettings;
}) {
  const [form, setForm] = useState({
    ...initialSettings,
    heroVideoUrl: initialSettings.heroVideoUrl ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          heroVideoUrl: form.heroVideoUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to update settings.");
        return;
      }
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <div className="text-[11px] font-semibold tracking-[0.22em] text-[#1677FF] uppercase">
          Studio Configuration
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-white">
          Contact &amp; Site Settings
        </h1>
        <p className="mt-1 text-sm text-[#8F98A6]">
          Every contact detail, WhatsApp number, map embed, currency, and SEO field updates live across the entire website.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>Settings saved and published to the live website.</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-8 rounded-2xl border border-[#2A303A] bg-[#15181E] p-6 sm:p-8"
      >
        <section className="space-y-4">
          <h2 className="border-b border-[#2A303A] pb-2 font-display text-base font-semibold text-white">
            Brand &amp; Currency
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Brand Name</label>
              <input
                required
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Brand Tagline</label>
              <input
                required
                value={form.brandTagline}
                onChange={(e) => setForm({ ...form, brandTagline: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Currency Code</label>
              <input
                required
                value={form.currencyCode}
                onChange={(e) => setForm({ ...form, currencyCode: e.target.value.toUpperCase() })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Currency Symbol</label>
              <input
                required
                value={form.currencySymbol}
                onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="border-b border-[#2A303A] pb-2 font-display text-base font-semibold text-white">
            Contact &amp; WhatsApp
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Phone Number</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">
                WhatsApp Number (with country code, digits only)
              </label>
              <input
                required
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Business Hours</label>
              <input
                required
                value={form.businessHours}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="border-b border-[#2A303A] pb-2 font-display text-base font-semibold text-white">
            Location &amp; Maps
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Address Line 1</label>
              <input
                required
                value={form.addressLine1}
                onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Address Line 2</label>
              <input
                value={form.addressLine2}
                onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">City / State / PIN</label>
              <input
                required
                value={form.cityStatePin}
                onChange={(e) => setForm({ ...form, cityStatePin: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Google Maps Link URL</label>
              <input
                value={form.mapsLinkUrl}
                onChange={(e) => setForm({ ...form, mapsLinkUrl: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-[#C5CBD3]">
                Map Embed Iframe URL (Google Maps Embed or OpenStreetMap)
              </label>
              <input
                value={form.mapsEmbedUrl}
                onChange={(e) => setForm({ ...form, mapsEmbedUrl: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="border-b border-[#2A303A] pb-2 font-display text-base font-semibold text-white">
            Social Links &amp; SEO
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Instagram URL</label>
              <input
                value={form.instagramUrl}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">YouTube URL</label>
              <input
                value={form.youtubeUrl}
                onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C5CBD3]">Facebook URL</label>
              <input
                value={form.facebookUrl}
                onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#C5CBD3]">SEO Title</label>
            <input
              required
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#C5CBD3]">SEO Description</label>
            <textarea
              rows={2}
              required
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#C5CBD3]">
              Optional Hero Background Video URL (.mp4 / .webm)
            </label>
            <input
              value={form.heroVideoUrl}
              onChange={(e) => setForm({ ...form, heroVideoUrl: e.target.value })}
              placeholder="Leave blank to use the flagship dark-studio hero photograph"
              className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </section>

        <div className="flex justify-end border-t border-[#2A303A] pt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#2C86FF] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save &amp; Publish Settings
          </button>
        </div>
      </form>
    </div>
  );
}
