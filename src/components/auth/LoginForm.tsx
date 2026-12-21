"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Loader2,
  ArrowLeft,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { KulluBand } from "@/components/PahadiAccents";

export function LoginForm({
  heading = "Sign In to Mahaal Syndicate",
  subheading = "Sign in with your email address or mobile number to access your dashboard.",
  badge = "Secure Multi-Role Portal",
}: {
  heading?: string;
  subheading?: string;
  badge?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const verified = searchParams.get("verified");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          rememberMe,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Invalid credentials.");
        return;
      }

      const roleHome: string = data.redirectPath || "/dashboard";
      let target = roleHome;
      // Honor ?next= only if safe internal path matching the user's dashboard area
      if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
        if (roleHome === "/admin" && nextPath.startsWith("/admin")) target = nextPath;
        else if (roleHome === "/staff" && nextPath.startsWith("/staff")) target = nextPath;
        else if (roleHome === "/dashboard" && nextPath.startsWith("/dashboard")) target = nextPath;
      }

      router.push(target);
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pahadi-aurora-bg relative flex min-h-screen flex-col items-center justify-center bg-bg-primary px-5 py-12 studio-grid-bg">
      <div className="absolute top-5 right-5 sm:top-6 sm:right-6">
        <ThemeToggle compact />
      </div>

      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-hairline bg-surface elevated-shadow">
        <KulluBand height={10} idSuffix="login" />
        <div className="p-6 sm:p-10">
          <div className="flex justify-center">
            <BrandLogo />
          </div>

          <div className="mt-7 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-elevated px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-accent-text uppercase">
              <Lock className="h-3 w-3" />
              {badge}
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-fg-primary">
              {heading}
            </h1>
            <p className="mt-1.5 text-sm text-fg-muted">{subheading}</p>
          </div>

          {verified === "true" && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-success-border bg-success-soft px-4 py-3 text-xs text-success-fg">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Email verified successfully. You can now sign in.</span>
            </div>
          )}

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
              <label
                htmlFor="login-identifier"
                className="mb-1.5 block text-xs font-medium text-fg-secondary"
              >
                Email or Mobile Number
              </label>
              <input
                id="login-identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 9845022332"
                className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-fg-secondary"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-accent-text hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg border border-hairline bg-surface-input py-3 pr-11 pl-4 text-sm text-fg-primary placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-fg-muted hover:text-fg-primary"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-fg-secondary">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Remember me on this device for 30 days
            </label>

            <button
              type="submit"
              disabled={loading}
              className="btn-pahadi mt-2 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-fg-muted">
            New customer?{" "}
            <Link href="/register" className="font-semibold text-accent-text hover:underline">
              Create an account
            </Link>
          </p>

          <div className="mt-6 border-t border-hairline pt-5 text-center">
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
