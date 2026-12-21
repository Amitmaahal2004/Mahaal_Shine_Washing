"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, Plus, Save, Trash2, Loader2, X } from "lucide-react";
import { PERMISSION_ACTIONS, PERMISSION_MODULES } from "@/lib/rbac";
import { cn } from "@/lib/format";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface RoleItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  dashboardType: "ADMIN" | "STAFF" | "CUSTOMER";
  isSystem: boolean;
  userCount: number;
  permissionKeys: string[];
}

export function RolesPermissionsManager() {
  const toast = useToast();
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [draftPerms, setDraftPerms] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [newRole, setNewRole] = useState({ name: "", description: "", dashboardType: "STAFF" as "ADMIN" | "STAFF" | "CUSTOMER" });
  const [deleteTarget, setDeleteTarget] = useState<RoleItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/roles", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error ?? "Unable to load roles.");
        return;
      }
      const list: RoleItem[] = data.roles ?? [];
      setRoles(list);
      setSelectedId((prev) => {
        const stillExists = list.find((r) => r.id === prev);
        const pick = stillExists ?? list.find((r) => r.slug === "manager") ?? list[0];
        if (pick) setDraftPerms(new Set(pick.permissionKeys));
        return pick?.id ?? "";
      });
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

  const selectedRole = roles.find((r) => r.id === selectedId) ?? null;

  const selectRole = (r: RoleItem) => {
    setSelectedId(r.id);
    setDraftPerms(new Set(r.permissionKeys));
  };

  const togglePerm = (key: string) => {
    if (!selectedRole || selectedRole.slug === "super-admin") return;
    setDraftPerms((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleModuleRow = (moduleKey: string) => {
    if (!selectedRole || selectedRole.slug === "super-admin") return;
    const keys = PERMISSION_ACTIONS.map((a) => `${moduleKey}.${a.key}`);
    const allChecked = keys.every((k) => draftPerms.has(k));
    setDraftPerms((prev) => {
      const next = new Set(prev);
      for (const k of keys) {
        if (allChecked) next.delete(k);
        else next.add(k);
      }
      return next;
    });
  };

  const savePermissions = async () => {
    if (!selectedRole) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/roles/${selectedRole.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissionKeys: Array.from(draftPerms) }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Save failed", data.error ?? "Could not save permissions.");
        return;
      }
      toast.success("Permissions updated", `Saved ${draftPerms.size} permissions for ${selectedRole.name}.`);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newRole, permissionKeys: ["dashboard.view"] }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Create failed", data.error ?? "Could not create role.");
        return;
      }
      toast.success("Custom role created", newRole.name);
      setCreateOpen(false);
      setNewRole({ name: "", description: "", dashboardType: "STAFF" });
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/roles/${deleteTarget.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error("Delete failed", data.error ?? "Could not delete role.");
      return;
    }
    toast.success("Role deleted");
    setDeleteTarget(null);
    setSelectedId("");
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.22em] text-accent-text uppercase">
            RBAC Security Matrix
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-fg-primary">
            Roles &amp; Permissions
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Every toggle is enforced strictly on backend APIs — unauthorized requests return HTTP 403 Forbidden.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          New Custom Role
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-accent-text" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Roles List */}
          <div className="space-y-2.5 lg:col-span-3">
            {roles.map((r) => {
              const active = r.id === selectedId;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectRole(r)}
                  className={cn(
                    "flex w-full flex-col items-start rounded-xl border p-4 text-left transition-colors",
                    active
                      ? "border-accent bg-accent-soft"
                      : "border-hairline bg-surface hover:border-hairline-strong"
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-fg-primary">{r.name}</span>
                    <span className="rounded bg-surface-elevated px-2 py-0.5 text-[10px] font-semibold text-fg-muted uppercase">
                      {r.dashboardType}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-fg-muted">{r.description}</p>
                  <div className="mt-2 text-[11px] font-medium text-fg-secondary">
                    {r.permissionKeys.length} perms &bull; {r.userCount} user(s)
                  </div>
                </button>
              );
            })}
          </div>

          {/* Permissions Matrix */}
          <div className="overflow-hidden rounded-2xl border border-hairline bg-surface surface-shadow lg:col-span-9">
            {selectedRole ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-5 w-5 text-accent-text" />
                    <div>
                      <h2 className="font-display text-lg font-bold text-fg-primary">
                        {selectedRole.name}
                      </h2>
                      <p className="text-xs text-fg-muted">{selectedRole.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!selectedRole.isSystem && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(selectedRole)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs font-semibold text-danger-fg"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                    {selectedRole.slug !== "super-admin" && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={savePermissions}
                        className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
                      >
                        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        Save Matrix
                      </button>
                    )}
                  </div>
                </div>

                {selectedRole.slug === "super-admin" && (
                  <div className="border-b border-hairline bg-brass-soft px-5 py-3 text-xs font-medium text-brass">
                    Super Admin always retains unrestricted access across all 72 permissions.
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-hairline bg-surface-elevated/80 tracking-wider text-fg-secondary uppercase">
                        <th className="px-5 py-3">Permission Group</th>
                        {PERMISSION_ACTIONS.map((a) => (
                          <th key={a.key} className="px-3 py-3 text-center">
                            {a.label}
                          </th>
                        ))}
                        <th className="px-4 py-3 text-center">All</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {PERMISSION_MODULES.map((mod) => {
                        const rowKeys = PERMISSION_ACTIONS.map((a) => `${mod.key}.${a.key}`);
                        const allOn = selectedRole.slug === "super-admin" || rowKeys.every((k) => draftPerms.has(k));
                        return (
                          <tr key={mod.key} className="hover:bg-surface-hover/40">
                            <td className="px-5 py-3 font-semibold text-fg-primary">{mod.label}</td>
                            {PERMISSION_ACTIONS.map((act) => {
                              const key = `${mod.key}.${act.key}`;
                              const checked = selectedRole.slug === "super-admin" || draftPerms.has(key);
                              return (
                                <td key={act.key} className="px-3 py-3 text-center">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    disabled={selectedRole.slug === "super-admin"}
                                    onChange={() => togglePerm(key)}
                                    aria-label={`${mod.label} ${act.label}`}
                                    className="h-4 w-4 cursor-pointer accent-[var(--accent)] disabled:cursor-not-allowed"
                                  />
                                </td>
                              );
                            })}
                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                disabled={selectedRole.slug === "super-admin"}
                                onClick={() => toggleModuleRow(mod.key)}
                                className={cn(
                                  "rounded px-2 py-0.5 text-[10px] font-semibold",
                                  allOn ? "bg-success-soft text-success-fg" : "bg-surface-elevated text-fg-muted"
                                )}
                              >
                                {allOn ? "Clear" : "All"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="p-10 text-center text-sm text-fg-muted">Select a role to configure permissions.</div>
            )}
          </div>
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-backdrop p-4 backdrop-blur-sm">
          <form onSubmit={handleCreateRole} className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 elevated-shadow">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-display text-lg font-bold text-fg-primary">Create Custom Role</h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="h-4 w-4 text-fg-muted" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Role Name *</label>
                <input required value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} placeholder="e.g., Floor Supervisor" className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Dashboard Type</label>
                <select value={newRole.dashboardType} onChange={(e) => setNewRole({ ...newRole, dashboardType: e.target.value as "ADMIN" | "STAFF" | "CUSTOMER" })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary">
                  <option value="STAFF">Staff Dashboard (mobile-first)</option>
                  <option value="ADMIN">Admin Dashboard (full console)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-fg-secondary">Description</label>
                <textarea rows={2} value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary" />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-hairline px-4 py-2 text-xs text-fg-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-pahadi rounded-lg px-5 py-2 text-xs font-semibold">Create Role</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Custom Role?"
        message={`Delete role "${deleteTarget?.name}"? Users with this role will lose permissions granted by it.`}
        confirmLabel="Delete Role"
        onConfirm={handleDeleteRole}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
