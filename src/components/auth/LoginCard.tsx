"use client";

import React, { useState } from "react";

interface LoginCardProps {
  onDemoLogin?: () => Promise<void> | void;
  onGoogleLogin?: () => Promise<void> | void;
  onEmailSubmit?: (email: string, password: string) => Promise<void> | void;
  onCreateAccount?: () => void;
}

export default function LoginCard({
  onDemoLogin,
  onGoogleLogin,
  onEmailSubmit,
  onCreateAccount,
}: LoginCardProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState<"demo" | "google" | "email" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runAction(type: "demo" | "google", fn?: () => Promise<void> | void) {
    setError(null);
    setLoading(type);
    try {
      await fn?.();
    } catch {
      setError("Authentication complete nahi ho paya. Kripya dobara try karein.");
    } finally {
      setLoading(null);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading("email");
    try {
      await onEmailSubmit?.(email.trim(), password);
    } catch {
      setError("Email ya password invalid hai.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6f7fb] text-slate-900 auth-grid-bg flex items-center justify-center px-4 py-10">
      {/* Ambient lighting */}
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl auth-orb" />
      <div
        className="pointer-events-none absolute -bottom-32 right-1/5 h-96 w-96 rounded-full bg-sky-200/50 blur-3xl auth-orb"
        style={{ animationDelay: "-6s" }}
      />

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Editorial Showcase + Interactive Feed Preview */}
        <div className="hidden lg:flex lg:col-span-7 flex-col gap-6 pr-6">
          <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Production Ready</span>
            <span className="text-slate-300">•</span>
            <span className="text-indigo-600 font-semibold">Next.js + Postgres + OAuth</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-5xl xl:text-[3.45rem] font-bold tracking-[-0.03em] text-slate-950 leading-[1.06]">
              Conversations that move at the speed of{" "}
              <span className="bg-gradient-to-r from-slate-950 via-indigo-700 to-sky-600 bg-clip-text text-transparent">
                now.
              </span>
            </h1>
            <p className="text-base text-slate-600 max-w-xl leading-relaxed">
              Curated timelines, instant media sharing, aur persistent sessions — ek calm, high-contrast workspace mein.
            </p>
          </div>

          {/* Sophisticated Preview Card */}
          <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_18px_50px_-20px_rgba(15,23,42,0.16)] backdrop-blur max-w-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-600 to-sky-500 text-white text-xs font-bold flex items-center justify-center">
                  XC
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">X-Clone Studio</p>
                  <p className="text-xs text-slate-500">@xclone • Verified Build</p>
                </div>
              </div>
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-700">
                Live Preview
              </span>
            </div>

            <div className="pt-3.5 space-y-2.5">
              <p className="text-sm text-slate-700 leading-relaxed">
                Shipped Prisma + Neon sync, Google OAuth, aur Cloudinary CDN uploads with zero-downtime DX.
              </p>
              <div className="flex items-center gap-5 pt-1 text-xs text-slate-400">
                <span>1.4k Reposts</span>
                <span>4.8k Likes</span>
                <span>Cloudinary Media</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Clean Auth Panel */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-8 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.2)]">
            <div className="flex items-center justify-between mb-6">
              <div className="h-11 w-11 rounded-2xl bg-slate-950 text-white flex items-center justify-center text-lg font-black tracking-tight shadow-sm">
                𝕏
              </div>
              <span className="text-xs font-medium text-slate-400">Sign in to continue</span>
            </div>

            <h2 className="text-2xl font-bold tracking-[-0.02em] text-slate-950">
              Happening now
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Sign in to X Clone with instant demo or Google.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                disabled={loading !== null}
                onClick={() => runAction("demo", onDemoLogin)}
                className="group w-full flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-950 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <span>{loading === "demo" ? "Opening demo..." : "One-Click Recruiter Demo"}</span>
                <span className="transition-transform group-hover:translate-x-0.5">→</span>
              </button>

              <button
                type="button"
                disabled={loading !== null}
                onClick={() => runAction("google", onGoogleLogin)}
                className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 hover:border-slate-300 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-9.37z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.06 1.16-3.12 0-5.77-2.11-6.72-4.96H1.21v3.1C3.19 21.22 7.27 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.62H1.21A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.21 5.38l4.07-3.1z" />
                  <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.27 0 3.19 2.78 1.21 6.62l4.07 3.1c.95-2.85 3.6-4.97 6.72-4.97z" />
                </svg>
                <span>{loading === "google" ? "Redirecting..." : "Continue with Google"}</span>
              </button>
            </div>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-medium uppercase tracking-widest text-slate-400">or</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 pr-16 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading !== null}
                className="w-full rounded-xl border border-slate-900 bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-950 hover:text-white active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                {loading === "email" ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={onCreateAccount}
                className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer"
              >
                Create account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
