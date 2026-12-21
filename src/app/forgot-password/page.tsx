"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Loader2, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { KulluBand } from "@/components/PahadiAccents";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    setDevResetUrl(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to process request.");
        return;
      }
      setSuccessMsg(data.message);
      if (data.devResetUrl) setDevResetUrl(data.devResetUrl);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pahadi-aurora-bg relative flex min-h-screen flex-col items-center justify-center bg-bg-primary px-5 py-12 studio-grid-bg">
      <div className="absolute top-5 right-5">
        <ThemeToggle compact />
      </div>
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-hairline bg-surface elevated-shadow">
        <KulluBand height={10} idSuffix="forgot" />
        <div className="p-6 sm:p-10">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <div className="mt-7 text-center">
            <h1 className="font-display text-2xl font-bold text-fg-primary">
              Reset Your Password
            </h1>
            <p className="mt-1.5 text-sm text-fg-muted">
              Enter your registered email address to receive a secure reset link (expires in 1 hour).
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger-fg">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mt-5 space-y-2 rounded-lg border border-success-border bg-success-soft px-4 py-3 text-xs text-success-fg">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
              {devResetUrl && (
                <div className="border-t border-success-border pt-2">
                  <span className="font-semibold">Local dev reset link: </span>
                  <Link href={devResetUrl} className="break-all underline">
                    {devResetUrl}
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="fp-email" className="mb-1.5 block text-xs font-medium text-fg-secondary">
                Email Address
              </label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-hairline bg-surface-input px-4 py-3 text-sm text-fg-primary focus:border-accent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-pahadi flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              Send Reset Link
            </button>
          </form>

          <div className="mt-6 border-t border-hairline pt-5 text-center">
            <Link href="/login" className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-fg-primary">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
