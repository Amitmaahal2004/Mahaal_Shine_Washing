"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2, ArrowLeft, CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { KulluBand } from "@/components/PahadiAccents";

function ResetPasswordInner() {
  const sp = useSearchParams();
  const token = sp.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError("Reset token is missing. Please open the link from your email.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Reset failed.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 sm:p-10">
      <div className="flex justify-center">
        <BrandLogo />
      </div>
      <div className="mt-7 text-center">
        <h1 className="font-display text-2xl font-bold text-fg-primary">
          Set New Password
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Choose a strong password (at least 8 characters) to secure your account.
        </p>
      </div>

      {done ? (
        <div className="mt-6 space-y-5 text-center">
          <div className="flex items-center gap-2 rounded-lg border border-success-border bg-success-soft px-4 py-3 text-sm text-success-fg">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Password reset successful! All previous sessions were signed out.</span>
          </div>
          <Link
            href="/login"
            className="btn-pahadi inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold"
          >
            Sign In With New Password
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger-fg">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="rp-pwd" className="mb-1.5 block text-xs font-medium text-fg-secondary">
              New Password
            </label>
            <div className="relative">
              <input
                id="rp-pwd"
                type={showPwd ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-hairline bg-surface-input py-3 pr-10 pl-4 text-sm text-fg-primary focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-label={showPwd ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-fg-muted hover:text-fg-primary"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="rp-confirm" className="mb-1.5 block text-xs font-medium text-fg-secondary">
              Confirm New Password
            </label>
            <input
              id="rp-confirm"
              type={showPwd ? "text" : "password"}
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-pahadi flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Reset Password
          </button>
        </form>
      )}

      <div className="mt-6 border-t border-hairline pt-5 text-center">
        <Link href="/login" className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-fg-primary">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="pahadi-aurora-bg relative flex min-h-screen flex-col items-center justify-center bg-bg-primary px-5 py-12 studio-grid-bg">
      <div className="absolute top-5 right-5">
        <ThemeToggle compact />
      </div>
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-hairline bg-surface elevated-shadow">
        <KulluBand height={10} idSuffix="reset" />
        <Suspense>
          <ResetPasswordInner />
        </Suspense>
      </div>
    </main>
  );
}
