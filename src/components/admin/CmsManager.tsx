"use client";

import { useCallback, useEffect, useState } from "react";
import { Save, Loader2, ArrowUp, ArrowDown, Plus, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { cn } from "@/lib/format";

interface SectionItem {
  key: string;
  label: string;
  isEnabled: boolean;
  sortOrder: number;
}

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  isActive: boolean;
  sortOrder: number;
}

type TabKey = "hero" | "sections" | "about" | "nav" | "seo" | "faqs";

export function CmsManager() {
  const toast = useToast();
  const [tab, setTab] = useState<TabKey>("hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    brandName: "",
    brandTagline: "",
    logoUrl: "",
    heroEyebrow: "",
    heroTitleLine1: "",
    heroTitleLine2: "",
    heroSubtitle: "",
    heroDescription: "",
    heroPrimaryCtaLabel: "",
    heroPrimaryCtaHref: "/book",
    heroSecondaryCtaLabel: "",
    heroSecondaryCtaHref: "#services",
    heroImageUrl: "/images/hero-sedan.jpg",
    heroVideoUrl: "",
    aboutEyebrow: "",
    aboutTitle: "",
    aboutDescription: "",
    aboutImageUrl: "/images/studio-wide.jpg",
    aboutHighlightsText: "",
    whyChooseEyebrow: "",
    whyChooseTitle: "",
    whyChooseDescription: "",
    footerDescription: "",
    footerCopyright: "",
    seoTitle: "",
    seoDescription: "",
    seoKeywords: "",
    ogImageUrl: "/images/hero-sedan.jpg",
    navLinks: [] as Array<{ label: string; href: string }>,
  });
  const [sections, setSections] = useState<SectionItem[]>([]);
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [newFaq, setNewFaq] = useState({ question: "", answer: "" });
  const [deleteFaq, setDeleteFaq] = useState<FaqRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cms", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error ?? "Could not load CMS data.");
        return;
      }
      const s = data.settings;
      setForm({
        brandName: s.brandName ?? "",
        brandTagline: s.brandTagline ?? "",
        logoUrl: s.logoUrl ?? "",
        heroEyebrow: s.heroEyebrow ?? "",
        heroTitleLine1: s.heroTitleLine1 ?? "",
        heroTitleLine2: s.heroTitleLine2 ?? "",
        heroSubtitle: s.heroSubtitle ?? "",
        heroDescription: s.heroDescription ?? "",
        heroPrimaryCtaLabel: s.heroPrimaryCtaLabel ?? "",
        heroPrimaryCtaHref: s.heroPrimaryCtaHref ?? "/book",
        heroSecondaryCtaLabel: s.heroSecondaryCtaLabel ?? "",
        heroSecondaryCtaHref: s.heroSecondaryCtaHref ?? "#services",
        heroImageUrl: s.heroImageUrl ?? "/images/hero-sedan.jpg",
        heroVideoUrl: s.heroVideoUrl ?? "",
        aboutEyebrow: s.aboutEyebrow ?? "",
        aboutTitle: s.aboutTitle ?? "",
        aboutDescription: s.aboutDescription ?? "",
        aboutImageUrl: s.aboutImageUrl ?? "/images/studio-wide.jpg",
        aboutHighlightsText: (s.aboutHighlights ?? []).join("\n"),
        whyChooseEyebrow: s.whyChooseEyebrow ?? "",
        whyChooseTitle: s.whyChooseTitle ?? "",
        whyChooseDescription: s.whyChooseDescription ?? "",
        footerDescription: s.footerDescription ?? "",
        footerCopyright: s.footerCopyright ?? "",
        seoTitle: s.seoTitle ?? "",
        seoDescription: s.seoDescription ?? "",
        seoKeywords: s.seoKeywords ?? "",
        ogImageUrl: s.ogImageUrl ?? "/images/hero-sedan.jpg",
        navLinks: s.navLinks ?? [],
      });
      setSections(data.sections ?? []);
      setFaqs(data.faqs ?? []);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  const uploadImage = async (file: File, field: "heroImageUrl" | "aboutImageUrl" | "ogImageUrl" | "logoUrl") => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      toast.error("Upload failed", data.error ?? "Invalid image.");
      return;
    }
    setForm((prev) => ({ ...prev, [field]: data.url }));
    toast.success("Image uploaded");
  };

  const saveCms = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: form.brandName,
          brandTagline: form.brandTagline,
          logoUrl: form.logoUrl || null,
          heroEyebrow: form.heroEyebrow || null,
          heroTitleLine1: form.heroTitleLine1,
          heroTitleLine2: form.heroTitleLine2,
          heroSubtitle: form.heroSubtitle,
          heroDescription: form.heroDescription,
          heroPrimaryCtaLabel: form.heroPrimaryCtaLabel,
          heroPrimaryCtaHref: form.heroPrimaryCtaHref,
          heroSecondaryCtaLabel: form.heroSecondaryCtaLabel,
          heroSecondaryCtaHref: form.heroSecondaryCtaHref,
          heroImageUrl: form.heroImageUrl,
          heroVideoUrl: form.heroVideoUrl || null,
          aboutEyebrow: form.aboutEyebrow,
          aboutTitle: form.aboutTitle,
          aboutDescription: form.aboutDescription,
          aboutImageUrl: form.aboutImageUrl,
          aboutHighlights: form.aboutHighlightsText
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
          whyChooseEyebrow: form.whyChooseEyebrow,
          whyChooseTitle: form.whyChooseTitle,
          whyChooseDescription: form.whyChooseDescription,
          footerDescription: form.footerDescription,
          footerCopyright: form.footerCopyright || null,
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
          seoKeywords: form.seoKeywords,
          ogImageUrl: form.ogImageUrl,
          navLinks: form.navLinks.filter((l) => l.label.trim() && l.href.trim()),
          sections: sections.map((s, idx) => ({ key: s.key, isEnabled: s.isEnabled, sortOrder: idx + 1 })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Save failed", data.error ?? "Unable to publish CMS changes.");
        return;
      }
      toast.success("Published live", "Website content has been updated.");
      await load();
    } finally {
      setSaving(false);
    }
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    setSections(next);
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newFaq, sortOrder: faqs.length + 1, isActive: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error("Error", data.error ?? "Could not add FAQ.");
      return;
    }
    setNewFaq({ question: "", answer: "" });
    toast.success("FAQ added");
    await load();
  };

  const confirmDeleteFaq = async () => {
    if (!deleteFaq) return;
    const res = await fetch(`/api/admin/faqs/${deleteFaq.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("FAQ removed");
      setDeleteFaq(null);
      await load();
    }
  };

  const TABS: Array<{ key: TabKey; label: string }> = [
    { key: "hero", label: "Hero Banner" },
    { key: "sections", label: "Section Order" },
    { key: "about", label: "About & Why Us" },
    { key: "nav", label: "Header & Footer" },
    { key: "seo", label: "SEO" },
    { key: "faqs", label: "FAQs" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            No-Code Website Control
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
            Website CMS
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Edit homepage copy, CTAs, hero media, section visibility/order, navigation, footer, SEO, and FAQs live.
          </p>
        </div>
        {tab !== "faqs" && (
          <button
            type="button"
            disabled={saving || loading}
            onClick={saveCms}
            className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Publish Changes
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-hairline pb-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
              tab === t.key
                ? "border-accent bg-accent-soft-strong text-accent-text"
                : "border-hairline bg-surface text-fg-secondary hover:border-hairline-strong"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" />
        </div>
      ) : tab === "hero" ? (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-hairline bg-surface p-6 surface-shadow sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Hero Heading Line 1</label>
            <input value={form.heroTitleLine1} onChange={(e) => setForm({ ...form, heroTitleLine1: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Hero Highlight Line 2</label>
            <input value={form.heroTitleLine2} onChange={(e) => setForm({ ...form, heroTitleLine2: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-fg-secondary">Hero Subtitle</label>
            <input value={form.heroSubtitle} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-fg-secondary">Hero Description</label>
            <textarea rows={3} value={form.heroDescription} onChange={(e) => setForm({ ...form, heroDescription: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Primary CTA Label</label>
            <input value={form.heroPrimaryCtaLabel} onChange={(e) => setForm({ ...form, heroPrimaryCtaLabel: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Primary CTA Link</label>
            <input value={form.heroPrimaryCtaHref} onChange={(e) => setForm({ ...form, heroPrimaryCtaHref: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Secondary CTA Label</label>
            <input value={form.heroSecondaryCtaLabel} onChange={(e) => setForm({ ...form, heroSecondaryCtaLabel: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Secondary CTA Link</label>
            <input value={form.heroSecondaryCtaHref} onChange={(e) => setForm({ ...form, heroSecondaryCtaHref: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-fg-secondary">Hero Background Image</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input value={form.heroImageUrl} onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })} className="flex-1 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-4 py-2 text-xs font-medium text-fg-primary hover:border-accent">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], "heroImageUrl")} />
              </label>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-fg-secondary">Optional Hero Video URL (.mp4 / .webm)</label>
            <input value={form.heroVideoUrl} onChange={(e) => setForm({ ...form, heroVideoUrl: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
        </div>
      ) : tab === "sections" ? (
        <div className="space-y-2.5 rounded-2xl border border-hairline bg-surface p-6 surface-shadow">
          <p className="mb-4 text-xs text-fg-muted">
            Reorder sections or toggle visibility on the homepage. Click <strong>Publish Changes</strong> to apply live.
          </p>
          {sections.map((sec, idx) => (
            <div key={sec.key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface-input px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-accent-text">#{idx + 1}</span>
                <span className="font-semibold text-sm text-fg-primary">{sec.label}</span>
                <span className="font-mono text-[10px] text-fg-muted">({sec.key})</span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => moveSection(idx, -1)} disabled={idx === 0} className="rounded border border-hairline p-1.5 text-fg-secondary disabled:opacity-30">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => moveSection(idx, 1)} disabled={idx === sections.length - 1} className="rounded border border-hairline p-1.5 text-fg-secondary disabled:opacity-30">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSections((prev) =>
                      prev.map((s) => (s.key === sec.key ? { ...s, isEnabled: !s.isEnabled } : s))
                    )
                  }
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-semibold",
                    sec.isEnabled
                      ? "border-success-border bg-success-soft text-success-fg"
                      : "border-danger-border bg-danger-soft text-danger-fg"
                  )}
                >
                  {sec.isEnabled ? "Visible" : "Hidden"}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === "about" ? (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-hairline bg-surface p-6 surface-shadow sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">About Eyebrow</label>
            <input value={form.aboutEyebrow} onChange={(e) => setForm({ ...form, aboutEyebrow: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">About Title</label>
            <input value={form.aboutTitle} onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-fg-secondary">About Description</label>
            <textarea rows={3} value={form.aboutDescription} onChange={(e) => setForm({ ...form, aboutDescription: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-fg-secondary">About Highlights (one per line)</label>
            <textarea rows={4} value={form.aboutHighlightsText} onChange={(e) => setForm({ ...form, aboutHighlightsText: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Why Choose Us Title</label>
            <input value={form.whyChooseTitle} onChange={(e) => setForm({ ...form, whyChooseTitle: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Why Choose Us Description</label>
            <input value={form.whyChooseDescription} onChange={(e) => setForm({ ...form, whyChooseDescription: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
        </div>
      ) : tab === "nav" ? (
        <div className="space-y-6 rounded-2xl border border-hairline bg-surface p-6 surface-shadow">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Brand Name</label>
              <input value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Logo URL (Optional custom logo)</label>
              <div className="flex gap-2">
                <input value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} placeholder="Leave blank for default mountain emblem" className="flex-1 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-xs">
                  <Upload className="h-3.5 w-3.5" />
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], "logoUrl")} />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-fg-secondary uppercase">Header Navigation Links</h3>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, navLinks: [...p.navLinks, { label: "", href: "/" }] }))}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent-text"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Link
              </button>
            </div>
            {form.navLinks.map((lnk, idx) => (
              <div key={idx} className="flex gap-2">
                <input value={lnk.label} onChange={(e) => setForm((p) => ({ ...p, navLinks: p.navLinks.map((l, i) => (i === idx ? { ...l, label: e.target.value } : l)) }))} placeholder="Label" className="w-40 rounded-lg border border-hairline bg-surface-input px-3 py-2 text-sm text-fg-primary" />
                <input value={lnk.href} onChange={(e) => setForm((p) => ({ ...p, navLinks: p.navLinks.map((l, i) => (i === idx ? { ...l, href: e.target.value } : l)) }))} placeholder="/#services" className="flex-1 rounded-lg border border-hairline bg-surface-input px-3 py-2 text-sm text-fg-primary" />
                <button type="button" onClick={() => setForm((p) => ({ ...p, navLinks: p.navLinks.filter((_, i) => i !== idx) }))} className="rounded-lg border border-hairline p-2 text-danger-fg">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Footer Description</label>
              <textarea rows={2} value={form.footerDescription} onChange={(e) => setForm({ ...form, footerDescription: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fg-secondary">Custom Footer Copyright (Optional)</label>
              <input value={form.footerCopyright} onChange={(e) => setForm({ ...form, footerCopyright: e.target.value })} placeholder="Leave blank for automatic year + brand name" className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
            </div>
          </div>
        </div>
      ) : tab === "seo" ? (
        <div className="space-y-4 rounded-2xl border border-hairline bg-surface p-6 surface-shadow">
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Meta Page Title</label>
            <input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Meta Description</label>
            <textarea rows={3} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">SEO Keywords (comma separated)</label>
            <input value={form.seoKeywords} onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-fg-secondary">Open Graph Social Image</label>
            <div className="flex gap-2">
              <input value={form.ogImageUrl} onChange={(e) => setForm({ ...form, ogImageUrl: e.target.value })} className="flex-1 rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-4 py-2 text-xs">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], "ogImageUrl")} />
              </label>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5 rounded-2xl border border-hairline bg-surface p-6 surface-shadow">
          <form onSubmit={addFaq} className="space-y-3 rounded-xl border border-hairline bg-surface-input p-4">
            <h3 className="text-xs font-semibold text-fg-secondary uppercase">Add New FAQ</h3>
            <input required placeholder="Question" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface px-3.5 py-2 text-sm text-fg-primary" />
            <textarea required rows={2} placeholder="Answer" value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface px-3.5 py-2 text-sm text-fg-primary" />
            <button type="submit" className="btn-pahadi inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold">
              <Plus className="h-3.5 w-3.5" />
              Add FAQ
            </button>
          </form>

          <div className="space-y-3">
            {faqs.map((faq) => (
              <div key={faq.id} className="flex items-start justify-between gap-4 rounded-xl border border-hairline bg-surface-input p-4">
                <div>
                  <div className="font-semibold text-sm text-fg-primary">{faq.question}</div>
                  <p className="mt-1 text-xs text-fg-secondary">{faq.answer}</p>
                </div>
                <button type="button" onClick={() => setDeleteFaq(faq)} className="rounded-lg border border-hairline p-2 text-danger-fg hover:border-danger-border">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteFaq)}
        title="Delete FAQ Item?"
        message={`Remove "${deleteFaq?.question}" from the public website?`}
        confirmLabel="Delete FAQ"
        onConfirm={confirmDeleteFaq}
        onCancel={() => setDeleteFaq(null)}
      />
    </div>
  );
}
