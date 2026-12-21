"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Invalid credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#101114] px-5 py-12 studio-grid-bg">
      <div className="w-full max-w-md rounded-2xl border border-[#2A303A] bg-[#15181E] p-8 sm:p-10">
        <div className="flex justify-center">
          <BrandLogo />
        </div>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#2A303A] bg-[#1C2027] px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#1677FF] uppercase">
            <Lock className="h-3 w-3" />
            Protected Admin Portal
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-white">
            Studio Control Sign In
          </h1>
          <p className="mt-1.5 text-sm text-[#8F98A6]">
            Sign in with your administrator credentials to manage bookings and studio settings.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-medium text-[#C5CBD3]"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@maahalsyndicate.com"
              className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-3 text-sm text-white placeholder-[#8F98A6]/60 focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-medium text-[#C5CBD3]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-lg border border-[#2A303A] bg-[#101114] px-4 py-3 text-sm text-white placeholder-[#8F98A6]/60 focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2C86FF] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In to Dashboard"
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-[#2A303A] pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#8F98A6] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to public website
          </Link>
        </div>
      </div>
    </main>
  );
}
