"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Play, MoveHorizontal, X, Maximize2 } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import { cn, getYoutubeEmbedUrl } from "@/lib/format";
import { SectionHeading } from "./MotionPrimitives";

export interface GalleryViewItem {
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
}

function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  title,
  vehicleLabel,
}: {
  beforeUrl: string;
  afterUrl: string;
  title: string;
  vehicleLabel: string | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  }, []);

  return (
    <div className="overflow-hidden rounded-xl border border-[#2A303A] bg-[#1C2027]">
      <div
        ref={containerRef}
        className="relative aspect-[16/9] w-full cursor-ew-resize select-none overflow-hidden touch-none"
        onPointerDown={(e) => {
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        role="slider"
        aria-label={`Before and after comparison for ${title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPosition((p) => Math.max(4, p - 4));
          if (e.key === "ArrowRight") setPosition((p) => Math.min(96, p + 4));
        }}
      >
        {/* After image (full base) */}
        <Image
          src={afterUrl}
          alt={`${title} — After detailing`}
          fill
          sizes="(max-width: 1024px) 100vw, 1200px"
          className="object-cover pointer-events-none"
          draggable={false}
        />

        {/* Before image (clipped left side) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={beforeUrl}
            alt={`${title} — Before wash`}
            fill
            sizes="(max-width: 1024px) 100vw, 1200px"
            className="object-cover"
            draggable={false}
          />
        </div>

        {/* Labels */}
        <div className="pointer-events-none absolute top-4 left-4 rounded border border-[#2A303A] bg-[#101114]/90 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#C5CBD3] uppercase">
          Before
        </div>
        <div className="pointer-events-none absolute top-4 right-4 rounded border border-[#1677FF]/60 bg-[#101114]/90 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-white uppercase">
          After
        </div>

        {/* Divider handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#1677FF] text-white">
            <MoveHorizontal className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-2 border-t border-[#2A303A] bg-[#15181E] px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-base font-semibold text-white">{title}</h3>
          {vehicleLabel && (
            <p className="text-xs text-[#8F98A6]">{vehicleLabel}</p>
          )}
        </div>
        <span className="text-[11px] font-medium tracking-[0.14em] text-[#1677FF] uppercase">
          Drag slider to compare
        </span>
      </div>
    </div>
  );
}

export function GallerySection({ items }: { items: GalleryViewItem[] }) {
  const [category, setCategory] = useState<string>("ALL");
  const [activeModal, setActiveModal] = useState<GalleryViewItem | null>(null);

  const beforeAfterHero = useMemo(
    () =>
      items.find(
        (item) => item.mediaType === "BEFORE_AFTER" && item.afterImageUrl
      ) ?? null,
    [items]
  );

  const filtered = useMemo(() => {
    const base =
      category === "ALL"
        ? items
        : items.filter((item) => item.category === category);
    // Avoid duplicating the hero slider when viewing ALL
    if (category === "ALL" && beforeAfterHero) {
      return base.filter((i) => i.id !== beforeAfterHero.id);
    }
    return base;
  }, [items, category, beforeAfterHero]);

  return (
    <section
      id="gallery"
      className="border-b border-[#2A303A] bg-[#101114] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Studio Gallery"
            title="Results you can inspect under daylight LEDs."
            description="Slide between real before-and-after studio restorations, close-up machine correction shots, and workshop reels."
          />

          <div className="flex flex-wrap gap-2">
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                  category === cat.value
                    ? "border-[#1677FF] bg-[#1677FF]/15 text-white"
                    : "border-[#2A303A] bg-[#15181E] text-[#C5CBD3] hover:border-[#C5CBD3]/40 hover:text-white"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Interactive Before / After Slider */}
        {(category === "ALL" || category === "BEFORE_AFTER") &&
          beforeAfterHero &&
          beforeAfterHero.afterImageUrl && (
            <div className="mt-10">
              <BeforeAfterSlider
                beforeUrl={beforeAfterHero.imageUrl}
                afterUrl={beforeAfterHero.afterImageUrl}
                title={beforeAfterHero.title}
                vehicleLabel={beforeAfterHero.vehicleLabel}
              />
            </div>
          )}

        {/* Masonry / Clean Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered
            .filter((i) => category !== "BEFORE_AFTER" || !i.afterImageUrl || i.id !== beforeAfterHero?.id)
            .map((item) => {
              const isVideo = item.mediaType === "VIDEO";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveModal(item)}
                  className="group relative overflow-hidden rounded-xl border border-[#2A303A] bg-[#1C2027] text-left transition-colors hover:border-[#1677FF]/60"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={item.afterImageUrl ?? item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/20 to-transparent" />

                    {isVideo ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/60 bg-[#101114]/80 text-white transition-transform group-hover:scale-105">
                          <Play className="ml-0.5 h-6 w-6 fill-current" />
                        </span>
                      </div>
                    ) : (
                      <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A303A] bg-[#101114]/80 text-[#C5CBD3] opacity-0 transition-opacity group-hover:opacity-100">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    )}

                    <div className="absolute right-0 bottom-0 left-0 p-5">
                      <div className="text-[10px] font-semibold tracking-[0.18em] text-[#1677FF] uppercase">
                        {isVideo ? "Studio Video" : item.category.replace("_", " / ")}
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-white">
                        {item.title}
                      </h3>
                      {item.vehicleLabel && (
                        <p className="mt-0.5 text-xs text-[#C5CBD3]">
                          {item.vehicleLabel}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
        </div>
      </div>

      {/* Lightbox / Video Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0C0F]/92 p-4 backdrop-blur-sm"
          onClick={() => setActiveModal(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeModal.title}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-[#2A303A] bg-[#15181E]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A303A] bg-[#101114]/90 text-white hover:border-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-[16/9] w-full bg-[#101114]">
              {activeModal.mediaType === "VIDEO" && activeModal.videoUrl ? (
                (() => {
                  const yt = getYoutubeEmbedUrl(activeModal.videoUrl);
                  if (yt) {
                    return (
                      <iframe
                        src={yt}
                        title={activeModal.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    );
                  }
                  return (
                    <video
                      src={activeModal.videoUrl}
                      poster={activeModal.imageUrl}
                      controls
                      autoPlay
                      className="h-full w-full object-contain"
                    />
                  );
                })()
              ) : (
                <>
                  <Image
                    src={activeModal.afterImageUrl ?? activeModal.imageUrl}
                    alt={activeModal.title}
                    fill
                    sizes="900px"
                    className="object-contain"
                  />
                  {activeModal.mediaType === "VIDEO" && !activeModal.videoUrl && (
                    <div className="absolute inset-x-4 bottom-4 rounded-lg border border-[#2A303A] bg-[#101114]/90 px-4 py-2.5 text-center text-xs text-[#C5CBD3]">
                      Attach a YouTube or MP4 reel URL in Admin &rarr; Gallery to enable video playback here.
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="border-t border-[#2A303A] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-white">
                  {activeModal.title}
                </h3>
                {activeModal.vehicleLabel && (
                  <span className="rounded border border-[#2A303A] bg-[#1C2027] px-2.5 py-1 text-xs text-[#C5CBD3]">
                    {activeModal.vehicleLabel}
                  </span>
                )}
              </div>
              {activeModal.caption && (
                <p className="mt-2 text-sm text-[#8F98A6]">{activeModal.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
