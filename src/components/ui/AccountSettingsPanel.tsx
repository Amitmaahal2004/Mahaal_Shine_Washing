"use client";

import { useState } from "react";
import { Loader2, Save, Lock, Eye, EyeOff, UserCheck } from "lucide-react";
import { useToast } from "./ToastProvider";

export function AccountSettingsPanel({
  initialName,
  initialEmail,
  initialMobile,
  initialAddress = "",
  initialVehicleNotes = "",
  showCustomerFields = false,
}: {
  initialName: string;
  initialEmail: string;
  initialMobile: string;
  initialAddress?: string;
  initialVehicleNotes?: string;
  showCustomerFields?: boolean;
}) {
  const toast = useToast();
  const [name, setName] = useState(initialName);
  const [mobile, setMobile] = useState(initialMobile);
  const [address, setAddress] = useState(initialAddress);
  const [vehicleNotes, setVehicleNotes] = useState(initialVehicleNotes);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          mobile,
          ...(showCustomerFields ? { address, vehicleNotes } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Update failed", data.error ?? "Could not save profile.");
        return;
      }
      toast.success("Profile updated", "Your details have been saved.");
    } catch {
      toast.error("Network error", "Unable to reach the server.");
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Password mismatch", "New passwords do not match.");
      return;
    }
    setSavingPwd(true);
    try {
      const res = await fetch("/api/account/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Password update failed", data.error ?? "Please try again.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated", "Other devices have been signed out.");
    } catch {
      toast.error("Network error", "Unable to reach the server.");
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <form
        onSubmit={saveProfile}
        className="rounded-2xl border border-hairline bg-surface p-6 surface-shadow space-y-5"
      >
        <div className="flex items-center gap-2.5 border-b border-hairline pb-4">
          <UserCheck className="h-5 w-5 text-heritage-bright" />
          <h2 className="font-display text-lg font-bold text-fg-primary">Profile Details</h2>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-fg-secondary">Email Address</label>
          <input
            type="email"
            disabled
            value={initialEmail}
            className="w-full cursor-not-allowed rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2.5 text-sm text-fg-muted"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-fg-secondary">Full Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-fg-secondary">Mobile Number</label>
          <input
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
          />
        </div>

        {showCustomerFields && (
          <>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-fg-secondary">Address</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, area, city"
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-fg-secondary">
                Saved Vehicle Notes
              </label>
              <textarea
                rows={3}
                value={vehicleNotes}
                onChange={(e) => setVehicleNotes(e.target.value)}
                placeholder="e.g., Ceramic coated, matte PPF on bonnet..."
                className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={savingProfile}
          className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
        >
          {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </form>

      <form
        onSubmit={changePassword}
        className="rounded-2xl border border-hairline bg-surface p-6 surface-shadow space-y-5"
      >
        <div className="flex items-center justify-between border-b border-hairline pb-4">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-accent-text" />
            <h2 className="font-display text-lg font-bold text-fg-primary">Change Password</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowPwd((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-fg-primary"
          >
            {showPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPwd ? "Hide" : "Show"}
          </button>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-fg-secondary">Current Password</label>
          <input
            type={showPwd ? "text" : "password"}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-fg-secondary">
            New Password (min 8 chars)
          </label>
          <input
            type={showPwd ? "text" : "password"}
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-fg-secondary">
            Confirm New Password
          </label>
          <input
            type={showPwd ? "text" : "password"}
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-lg border border-hairline bg-surface-input px-3.5 py-2.5 text-sm text-fg-primary focus:border-accent focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={savingPwd}
          className="btn-pahadi inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
        >
          {savingPwd ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          Update Password
        </button>
      </form>
    </div>
  );
}
