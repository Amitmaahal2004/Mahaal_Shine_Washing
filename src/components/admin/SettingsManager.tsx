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
    <div className="space-y-6">
      <div>
        <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
          Studio Configuration
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
          Contact &amp; Site Settings
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-fg-muted">
          Every contact detail, WhatsApp number, map embed, currency, and SEO field updates live across the entire website.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger-fg">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-lg border border-success-border bg-success-soft px-4 py-3 text-sm text-success-fg">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Settings saved and published to the live website.</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-8 rounded-2xl border border-hairline bg-surface p-5 surface-shadow sm:p-8"
      >
        <section className="space-y-4">
          <h2 className="border-b border-hairline pb-2 font-display text-base font-semibold text-fg-primary">
            Brand &amp; Currency
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Brand Name</label>
              <input
                required
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Brand Tagline</label>
              <input
                required
                value={form.brandTagline}
                onChange={(e) => setForm({ ...form, brandTagline: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Currency Code</label>
              <input
                required
                value={form.currencyCode}
                onChange={(e) => setForm({ ...form, currencyCode: e.target.value.toUpperCase() })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Currency Symbol</label>
              <input
                required
                value={form.currencySymbol}
                onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="border-b border-hairline pb-2 font-display text-base font-semibold text-fg-primary">
            Contact &amp; WhatsApp
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Phone Number</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">
                WhatsApp Number (digits only)
              </label>
              <input
                required
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Business Hours</label>
              <input
                required
                value={form.businessHours}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="border-b border-hairline pb-2 font-display text-base font-semibold text-fg-primary">
            Location &amp; Maps
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Address Line 1</label>
              <input
                required
                value={form.addressLine1}
                onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Address Line 2</label>
              <input
                value={form.addressLine2}
                onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">City / State / PIN</label>
              <input
                required
                value={form.cityStatePin}
                onChange={(e) => setForm({ ...form, cityStatePin: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Google Maps Link URL</label>
              <input
                value={form.mapsLinkUrl}
                onChange={(e) => setForm({ ...form, mapsLinkUrl: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-fg-secondary">
                Map Embed Iframe URL (Google Maps Embed or OpenStreetMap)
              </label>
              <input
                value={form.mapsEmbedUrl}
                onChange={(e) => setForm({ ...form, mapsEmbedUrl: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="border-b border-hairline pb-2 font-display text-base font-semibold text-fg-primary">
            Social Links &amp; SEO
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Instagram URL</label>
              <input
                value={form.instagramUrl}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">YouTube URL</label>
              <input
                value={form.youtubeUrl}
                onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Facebook URL</label>
              <input
                value={form.facebookUrl}
                onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">SEO Title</label>
              <input
                required
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">
                Optional Hero Background Video URL (.mp4 / .webm)
              </label>
              <input
                value={form.heroVideoUrl}
                onChange={(e) => setForm({ ...form, heroVideoUrl: e.target.value })}
                placeholder="Leave blank to use the flagship studio hero photograph"
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">SEO Description</label>
            <textarea
              rows={2}
              required
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
            />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="border-b border-hairline pb-2 font-display text-base font-semibold text-fg-primary">
            Tax, Invoice &amp; Booking Capacity Settings
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex items-center gap-2 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-xs text-fg-secondary">
              <input
                type="checkbox"
                checked={form.taxEnabled}
                onChange={(e) => setForm({ ...form, taxEnabled: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              Enable Tax on Invoices
            </label>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Tax Label (e.g., GST)</label>
              <input
                value={form.taxLabel}
                onChange={(e) => setForm({ ...form, taxLabel: e.target.value })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Tax Rate (%)</label>
              <input
                type="number"
                min={0}
                max={50}
                step="0.5"
                value={form.taxRatePercent}
                onChange={(e) => setForm({ ...form, taxRatePercent: Number(e.target.value) })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Invoice Prefix</label>
              <input
                value={form.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Default Bay Capacity</label>
              <input
                type="number"
                min={1}
                max={20}
                value={form.defaultBayCapacity}
                onChange={(e) => setForm({ ...form, defaultBayCapacity: Number(e.target.value) })}
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
              />
            </div>
            <label className="flex items-center gap-2 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-xs text-fg-secondary">
              <input
                type="checkbox"
                checked={form.emailNotificationsEnabled}
                onChange={(e) => setForm({ ...form, emailNotificationsEnabled: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              Email Notifications
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-xs text-fg-secondary">
              <input
                type="checkbox"
                checked={form.whatsappNotificationsEnabled}
                onChange={(e) => setForm({ ...form, whatsappNotificationsEnabled: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              WhatsApp Notifications
            </label>
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Invoice Terms &amp; Footer Note</label>
            <textarea
              rows={2}
              value={form.invoiceTerms}
              onChange={(e) => setForm({ ...form, invoiceTerms: e.target.value })}
              className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
            />
          </div>
        </section>

        <div className="flex justify-end border-t border-hairline pt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save &amp; Publish Settings
          </button>
        </div>
      </form>
    </div>
  );
}
