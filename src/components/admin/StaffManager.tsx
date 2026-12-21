"use client";

import { useCallback, useEffect, useState } from "react";
import { UserPlus, Pencil, KeyRound, X, Loader2, Shield, Trash2 } from "lucide-react";
import { cn, formatCurrency } from "@/lib/format";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface RoleRef {
  id: string;
  slug: string;
  name: string;
  dashboardType: string;
}

interface StaffRow {
  id: string;
  name: string;
  email: string;
  mobile: string | null;
  accountType: string;
  isActive: boolean;
  isBlocked: boolean;
  profile: {
    employeeCode: string;
    title: string;
    department: string;
    salary: number | null;
    isAvailable: boolean;
  } | null;
  roles: RoleRef[];
  permissionOverrides: Array<{ permissionKey: string; effect: "ALLOW" | "DENY" }>;
  stats: { assignedJobs: number; inProgressJobs: number; completedJobs: number };
}

export function StaffManager({
  currencySymbol,
  currencyCode,
  permissions = { canCreate: true, canEdit: true, canDelete: true, canManage: true },
}: {
  currencySymbol: string;
  currencyCode: string;
  permissions?: {
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canManage: boolean;
  };
}) {
  const toast = useToast();
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [roles, setRoles] = useState<RoleRef[]>([]);
  const [allPerms, setAllPerms] = useState<Array<{ key: string; module: string; action: string }>>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    title: "Detailing Specialist",
    department: "Detailing Bay",
    salary: "",
    roleIds: [] as string[],
    isActive: true,
    overrides: {} as Record<string, "ALLOW" | "DENY">,
  });

  const [resetTarget, setResetTarget] = useState<StaffRow | null>(null);
  const [newPwd, setNewPwd] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<StaffRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const sRes = await fetch("/api/admin/staff", { cache: "no-store" });
      const sData = await sRes.json();
      if (!sRes.ok) {
        toast.error("Error", sData.error ?? "Unable to load staff.");
        return;
      }
      setStaff(sData.staff ?? []);

      if (permissions.canManage) {
        const rRes = await fetch("/api/admin/roles", { cache: "no-store" });
        if (rRes.ok) {
          const rData = await rRes.json();
          setRoles((rData.roles ?? []).filter((r: RoleRef) => r.slug !== "customer"));
          setAllPerms(rData.permissions ?? []);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [toast, permissions.canManage]);

  useEffect(() => {
    const t = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      email: "",
      mobile: "",
      password: "",
      title: "Detailing Specialist",
      department: "Detailing Bay",
      salary: "",
      roleIds: roles.find((r) => r.slug === "car-washer") ? [roles.find((r) => r.slug === "car-washer")!.id] : [],
      isActive: true,
      overrides: {},
    });
    setModalOpen(true);
  };

  const openEdit = (s: StaffRow) => {
    setEditing(s);
    const ovMap: Record<string, "ALLOW" | "DENY"> = {};
    for (const ov of s.permissionOverrides) ovMap[ov.permissionKey] = ov.effect;
    setForm({
      name: s.name,
      email: s.email,
      mobile: s.mobile ?? "",
      password: "",
      title: s.profile?.title ?? "Detailing Specialist",
      department: s.profile?.department ?? "Detailing Bay",
      salary: s.profile?.salary != null ? String(s.profile.salary) : "",
      roleIds: s.roles.map((r) => r.id),
      isActive: s.isActive,
      overrides: ovMap,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const permissionOverrides = Object.entries(form.overrides).map(([permissionKey, effect]) => ({
        permissionKey,
        effect,
      }));
      const payload = editing
        ? {
            name: form.name,
            mobile: form.mobile || undefined,
            title: form.title,
            department: form.department,
            salary: form.salary ? Number(form.salary) : null,
            roleIds: form.roleIds,
            isActive: form.isActive,
            permissionOverrides,
          }
        : {
            name: form.name,
            email: form.email,
            mobile: form.mobile,
            password: form.password,
            title: form.title,
            department: form.department,
            salary: form.salary ? Number(form.salary) : null,
            roleIds: form.roleIds,
            isActive: form.isActive,
            permissionOverrides,
          };

      const res = await fetch(editing ? `/api/admin/staff/${editing.id}` : "/api/admin/staff", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Save failed", data.error ?? "Could not save staff account.");
        return;
      }
      toast.success(editing ? "Staff updated" : "Staff account created");
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/staff/${resetTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetPassword: newPwd }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Reset failed", data.error ?? "Could not reset password.");
        return;
      }
      toast.success("Password reset", `${resetTarget.name}'s active sessions were signed out.`);
      setResetTarget(null);
      setNewPwd("");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/staff/${deleteTarget.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error("Delete failed", data.error ?? "Could not delete staff member.");
      return;
    }
    toast.success("Staff deleted");
    setDeleteTarget(null);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            Team &amp; Access Control
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
            Staff Management
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Staff accounts can only be created by authorized administrators.
          </p>
        </div>
        {permissions.canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
          >
            <UserPlus className="h-4 w-4" />
            Create Staff Account
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {staff.map((s) => (
            <div key={s.id} className="rounded-2xl border border-hairline bg-surface p-5 surface-shadow">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-fg-primary truncate">{s.name}</h3>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        s.isActive
                          ? "border-success-border bg-success-soft text-success-fg"
                          : "border-danger-border bg-danger-soft text-danger-fg"
                      )}
                    >
                      {s.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="text-xs text-fg-muted">{s.profile?.title ?? "Team Member"} &bull; {s.profile?.employeeCode ?? "ADMIN"}</div>
                  <div className="mt-1 truncate text-xs text-fg-secondary">{s.email}</div>
                  {s.mobile && <div className="text-xs text-fg-muted">{s.mobile}</div>}
                </div>
                <div className="flex shrink-0 gap-1">
                  {permissions.canEdit && (
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      title="Edit staff & permissions"
                      className="rounded-lg border border-hairline p-2 text-fg-secondary hover:border-accent hover:text-fg-primary"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {permissions.canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setResetTarget(s);
                        setNewPwd("");
                      }}
                      title="Reset password"
                      className="rounded-lg border border-hairline p-2 text-fg-secondary hover:border-warning-border hover:text-warning-fg"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {permissions.canDelete && !s.roles.some((r) => r.slug === "super-admin") && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(s)}
                      title="Delete staff"
                      className="rounded-lg border border-hairline p-2 text-fg-muted hover:border-danger-border hover:text-danger-fg"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {s.roles.map((r) => (
                  <span
                    key={r.id}
                    className="inline-flex items-center gap-1 rounded-md border border-heritage-border bg-heritage-soft px-2 py-0.5 text-[10px] font-semibold text-heritage-bright"
                  >
                    <Shield className="h-2.5 w-2.5" />
                    {r.name}
                  </span>
                ))}
                {s.permissionOverrides.length > 0 && (
                  <span className="rounded-md border border-brass-border bg-brass-soft px-2 py-0.5 text-[10px] font-semibold text-brass">
                    +{s.permissionOverrides.length} custom override(s)
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-hairline pt-4 text-center">
                <div>
                  <div className="font-display text-lg font-bold text-fg-primary">{s.stats.assignedJobs}</div>
                  <div className="text-[10px] text-fg-muted uppercase">Assigned</div>
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-info-fg">{s.stats.inProgressJobs}</div>
                  <div className="text-[10px] text-fg-muted uppercase">Active</div>
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-success-fg">{s.stats.completedJobs}</div>
                  <div className="text-[10px] text-fg-muted uppercase">Completed</div>
                </div>
              </div>

              {s.profile?.salary != null && (
                <div className="mt-3 text-right text-[11px] text-fg-muted">
                  Monthly salary: <span className="font-mono font-semibold text-fg-secondary">{formatCurrency(s.profile.salary, currencySymbol, currencyCode)}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Staff Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-hairline bg-surface p-6 elevated-shadow"
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-display text-xl font-bold text-fg-primary">
                {editing ? `Edit Staff: ${editing.name}` : "Create Staff Account"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-fg-muted" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Full Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Mobile *</label>
                <input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
              {!editing && (
                <>
                  <div>
                    <label className="mb-1 block text-xs text-fg-secondary">Email *</label>
                    <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-fg-secondary">Initial Password (min 8) *</label>
                    <input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
                  </div>
                </>
              )}
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Job Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Department</label>
                <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Salary (Optional)</label>
                <input type="number" min={0} value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
              <label className="flex items-center gap-2 pt-6 text-xs text-fg-secondary">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-[var(--accent)]" />
                Account active (allowed to sign in)
              </label>
            </div>

            <div className="mt-5">
              <div className="mb-2 text-xs font-semibold text-fg-secondary uppercase">Assign Roles</div>
              <div className="flex flex-wrap gap-2">
                {roles.map((r) => {
                  const active = form.roleIds.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          roleIds: active
                            ? prev.roleIds.filter((id) => id !== r.id)
                            : [...prev.roleIds, r.id],
                        }))
                      }
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                        active
                          ? "border-accent bg-accent-soft-strong text-accent-text"
                          : "border-hairline bg-surface-input text-fg-secondary hover:border-hairline-strong"
                      )}
                    >
                      {r.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Individual permission overrides */}
            {allPerms.length > 0 && (
              <div className="mt-5">
                <div className="mb-2 text-xs font-semibold text-fg-secondary uppercase">
                  Individual Permission Overrides (Optional — DENY overrides role)
                </div>
                <div className="max-h-56 overflow-y-auto rounded-xl border border-hairline bg-surface-input p-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {allPerms.map((p) => {
                    const current = form.overrides[p.key] ?? "";
                    return (
                      <div key={p.key} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-mono text-[11px] text-fg-secondary">{p.key}</span>
                        <select
                          value={current}
                          onChange={(e) => {
                            const val = e.target.value as "" | "ALLOW" | "DENY";
                            setForm((prev) => {
                              const next = { ...prev.overrides };
                              if (!val) delete next[p.key];
                              else next[p.key] = val;
                              return { ...prev, overrides: next };
                            });
                          }}
                          className="rounded border border-hairline bg-surface px-1.5 py-0.5 text-[10px] text-fg-primary"
                        >
                          <option value="">Role default</option>
                          <option value="ALLOW">ALLOW</option>
                          <option value="DENY">DENY</option>
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3 border-t border-hairline pt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-hairline px-4 py-2 text-xs text-fg-secondary">Cancel</button>
              <button type="submit" disabled={saving || form.roleIds.length === 0} className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold">
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {editing ? "Save Changes" : "Create Staff"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Staff Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form onSubmit={handleResetPassword} className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 elevated-shadow">
            <h2 className="font-display text-lg font-bold text-fg-primary">
              Reset Password — {resetTarget.name}
            </h2>
            <p className="mt-1 text-xs text-fg-muted">
              Existing active sessions for this staff member will be signed out immediately.
            </p>
            <input
              type="password"
              required
              minLength={8}
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="New password (min 8 chars)"
              className="mt-4 w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary"
            />
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setResetTarget(null)} className="rounded-lg border border-hairline px-4 py-2 text-xs text-fg-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-pahadi rounded-lg px-4 py-2 text-xs font-semibold">Reset Password</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Staff Account?"
        message={`Permanently delete ${deleteTarget?.name} (${deleteTarget?.email})? Consider deactivating instead if you want to keep assignment history.`}
        confirmLabel="Delete Staff"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
