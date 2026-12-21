"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, Loader2, ArrowLeft, AlertCircle, Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { KulluBand } from "@/components/PahadiAccents";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptTerms) {
      setError("Please accept the terms and conditions to continue.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          password,
          confirmPassword,
          acceptTerms: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Registration failed.");
        return;
      }
      router.push(data.redirectPath || "/dashboard");
      router.refresh();
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pahadi-aurora-bg relative flex min-h-screen flex-col items-center justify-center bg-bg-primary px-5 py-12 studio-grid-bg">
      <div className="absolute top-5 right-5 sm:top-6 sm:right-6">
        <ThemeToggle compact />
      </div>

      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-hairline bg-surface elevated-shadow">
        <KulluBand height={10} idSuffix="register" />
        <div className="p-6 sm:p-10">
          <div className="flex justify-center">
            <BrandLogo />
          </div>

          <div className="mt-7 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-elevated px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-heritage-bright uppercase">
              <UserPlus className="h-3 w-3" />
              Customer Account
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-fg-primary">
              Create Your Account
            </h1>
            <p className="mt-1.5 text-sm text-fg-muted">
              Manage bookings, track detailing progress, view invoices, and rebook in one tap.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-center gap-2 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger-fg"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-xs font-medium text-fg-secondary">
                Full Name *
              </label>
              <input
                id="reg-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Varun Menon"
                className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-xs font-medium text-fg-secondary">
                  Email Address *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-mobile" className="mb-1.5 block text-xs font-medium text-fg-secondary">
                  Mobile Number *
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="98450 22332"
                  className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="mb-1.5 block text-xs font-medium text-fg-secondary">
                  Password (min 8 chars) *
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-hairline bg-surface-input py-3 pr-10 pl-4 text-sm text-fg-primary focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-fg-muted hover:text-fg-primary"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="reg-confirm" className="mb-1.5 block text-xs font-medium text-fg-secondary">
                  Confirm Password *
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-fg-secondary">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
              />
              <span>
                I agree to Mahaal Syndicate&apos;s Terms of Service and Privacy Policy for managing my detailing appointments.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="btn-pahadi flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Customer Account"
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-fg-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-accent-text hover:underline">
              Sign in
            </Link>
          </p>

          <div className="mt-5 border-t border-hairline pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-fg-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to public website
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
