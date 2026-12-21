"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Phone,
  Play,
  CheckCircle2,
  Loader2,
  Camera,
  Car,
  Clock,
  Save,
  RefreshCw,
} from "lucide-react";
import { STATUS_MAP } from "@/lib/constants";
import { cn, formatDateDisplay } from "@/lib/format";
import { useToast } from "@/components/ui/ToastProvider";

interface StaffJob {
  assignmentId: string;
  roleInJob: string;
  booking: {
    id: string;
    bookingCode: string;
    customerName: string;
    mobile: string;
    carBrand: string;
    carModel: string;
    carType: string;
    serviceName: string;
    bookingDate: string;
    timeSlotLabel: string;
    notes: string | null;
    staffNotes: string | null;
    beforePhotoUrl: string | null;
    afterPhotoUrl: string | null;
    status: string;
  };
}

export function StaffDashboardClient() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<StaffJob[]>([]);
  const [stats, setStats] = useState({ assigned: 0, today: 0, pending: 0, inProgress: 0, completed: 0 });
  const [canUploadPhotos, setCanUploadPhotos] = useState(false);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/staff/dashboard", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setLoadError(data.error ?? "Unable to load assigned jobs.");
        toast.error("Error", data.error ?? "Unable to load assigned jobs.");
        return;
      }
      setJobs(data.jobs ?? []);
      setStats(data.stats ?? { assigned: 0, today: 0, pending: 0, inProgress: 0, completed: 0 });
      setCanUploadPhotos(Boolean(data.canUploadPhotos));
      const drafts: Record<string, string> = {};
      for (const j of (data.jobs ?? []) as StaffJob[]) {
        drafts[j.booking.id] = j.booking.staffNotes ?? "";
      }
      setNotesDraft(drafts);
    } catch {
      setLoadError("Network error while loading assigned jobs.");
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

  const updateJob = async (
    bookingId: string,
    patch: { status?: "VEHICLE_RECEIVED" | "WASHING_IN_PROGRESS" | "COMPLETED"; staffNotes?: string }
  ) => {
    setBusyId(bookingId);
    try {
      const res = await fetch(`/api/staff/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Update failed", data.error ?? "Unable to update job.");
        return;
      }
      toast.success(
        patch.status ? `Marked ${patch.status.replaceAll("_", " ")}` : "Job note saved"
      );
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const uploadPhoto = async (bookingId: string, kind: "before" | "after", file: File) => {
    setBusyId(bookingId);
    try {
      const fd = new FormData();
      fd.append("kind", kind);
      fd.append("file", file);
      const res = await fetch(`/api/staff/bookings/${bookingId}/photos`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Upload failed", data.error ?? "Photo permission not granted.");
        return;
      }
      toast.success(`${kind === "before" ? "Before" : "After"} photo uploaded`);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.22em] text-heritage-bright uppercase">
            Bay Operator Workspace
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">My Assigned Jobs</h1>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-fg-primary"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {/* Big readable KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Assigned", val: stats.assigned, tone: "text-fg-primary" },
          { label: "Today", val: stats.today, tone: "text-accent-text" },
          { label: "Pending", val: stats.pending, tone: "text-warning-fg" },
          { label: "In Progress", val: stats.inProgress, tone: "text-info-fg" },
          { label: "Completed", val: stats.completed, tone: "text-success-fg" },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-hairline bg-surface p-4 surface-shadow">
            <div className="text-[11px] font-medium text-fg-muted uppercase">{k.label}</div>
            <div className={cn("mt-1 font-display text-3xl font-bold", k.tone)}>{k.val}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-accent-text" /></div>
      ) : loadError ? (
        <div className="space-y-3 rounded-2xl border border-danger-border bg-danger-soft p-8 text-center text-sm text-danger-fg">
          <p>{loadError}</p>
          <button type="button" onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-danger-border bg-surface px-4 py-2 text-xs font-semibold text-fg-primary">
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-hairline bg-surface p-10 text-center text-sm text-fg-muted">
          No jobs are currently assigned to you. You&apos;ll get an alert when the admin assigns your next bay job.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {jobs.map(({ booking: b, roleInJob }) => {
            const meta = STATUS_MAP[b.status];
            const isBusy = busyId === b.id;
            return (
              <article key={b.id} className="overflow-hidden rounded-2xl border border-hairline bg-surface surface-shadow">
                <div className="pahadi-jewel-panel flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                  <div>
                    <div className="font-mono text-sm font-bold text-banner-gold">{b.bookingCode}</div>
                    <div className="text-[11px] text-banner-fg-muted">{roleInJob}</div>
                  </div>
                  <span className={cn("rounded-full border px-3 py-1 text-[11px] font-semibold", meta?.badgeClass)}>
                    {meta?.label ?? b.status}
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 font-display text-lg font-bold text-fg-primary">
                        <Car className="h-4 w-4 text-accent-text" />
                        {b.carBrand} {b.carModel} ({b.carType})
                      </div>
                      <div className="mt-0.5 text-sm font-medium text-heritage-bright">{b.serviceName}</div>
                    </div>
                    <a
                      href={`tel:${b.mobile}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-xs font-semibold text-fg-primary hover:border-heritage"
                    >
                      <Phone className="h-3.5 w-3.5 text-heritage-bright" />
                      {b.customerName} &bull; {b.mobile}
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-fg-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-accent-text" />
                      {formatDateDisplay(b.bookingDate)} &bull; {b.timeSlotLabel}
                    </span>
                  </div>

                  {b.notes && (
                    <div className="rounded-lg border border-warning-border bg-warning-soft px-3.5 py-2 text-xs text-warning-fg">
                      <strong>Customer note:</strong> {b.notes}
                    </div>
                  )}

                  {/* Job notes */}
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={notesDraft[b.id] ?? ""}
                      onChange={(e) => setNotesDraft((p) => ({ ...p, [b.id]: e.target.value }))}
                      placeholder="Add internal job note (e.g., tar removed, swirl marks noted)..."
                      className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2 text-xs text-fg-primary"
                    />
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => updateJob(b.id, { staffNotes: notesDraft[b.id] ?? "" })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-fg-primary hover:border-accent"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Note
                    </button>
                  </div>

                  {/* Optional before/after upload (only when permission granted by Admin) */}
                  {canUploadPhotos && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-hairline bg-surface-input py-2.5 text-xs font-semibold text-fg-primary hover:border-accent">
                        <Camera className="h-4 w-4 text-accent-text" />
                        {b.beforePhotoUrl ? "Update Before" : "Before Photo"}
                        <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && uploadPhoto(b.id, "before", e.target.files[0])} />
                      </label>
                      <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-hairline bg-surface-input py-2.5 text-xs font-semibold text-fg-primary hover:border-heritage">
                        <Camera className="h-4 w-4 text-heritage-bright" />
                        {b.afterPhotoUrl ? "Update After" : "After Photo"}
                        <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && uploadPhoto(b.id, "after", e.target.files[0])} />
                      </label>
                    </div>
                  )}

                  {(b.beforePhotoUrl || b.afterPhotoUrl) && (
                    <div className="flex flex-wrap gap-3 text-[11px]">
                      {b.beforePhotoUrl && (
                        <a href={b.beforePhotoUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-text hover:underline">
                          View Before Photo
                        </a>
                      )}
                      {b.afterPhotoUrl && (
                        <a href={b.afterPhotoUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-heritage-bright hover:underline">
                          View After Photo
                        </a>
                      )}
                    </div>
                  )}

                  {/* Big mobile-first action buttons */}
                  {b.status === "CANCELLED" ? (
                    <div className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-center text-xs font-semibold text-danger-fg">
                      This booking was cancelled — no wash action required.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 border-t border-hairline pt-4 sm:grid-cols-2">
                      {b.status !== "WASHING_IN_PROGRESS" && b.status !== "COMPLETED" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => updateJob(b.id, { status: "WASHING_IN_PROGRESS" })}
                          className="btn-pahadi flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold disabled:opacity-60"
                        >
                          {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                          Start Washing
                        </button>
                      )}
                      {b.status !== "COMPLETED" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => updateJob(b.id, { status: "COMPLETED" })}
                          className="flex items-center justify-center gap-2 rounded-xl bg-success py-3.5 text-sm font-bold text-on-success transition-colors hover:bg-success-hover disabled:opacity-60"
                        >
                          {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                          Mark Completed
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
