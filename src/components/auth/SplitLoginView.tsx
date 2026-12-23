"use client";

import React, { useState } from "react";

interface SplitLoginViewProps {
  onDemoLogin?: () => Promise<void> | void;
  onGoogleLogin?: () => Promise<void> | void;
  onEmailSubmit?: (email: string, password: string) => Promise<void> | void;
  onCreateAccount?: () => void;
}

export default function SplitLoginView({
  onDemoLogin,
  onGoogleLogin,
  onEmailSubmit,
  onCreateAccount,
}: SplitLoginViewProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState<"demo" | "google" | "email" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(type: "demo" | "google", fn?: () => Promise<void> | void) {
    setError(null);
    setLoading(type);
    try {
      await fn?.();
    } catch {
      setError("Login complete nahi ho paya. Dobara try karo.");
    } finally {
      setLoading(null);
    }
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading("email");
    try {
      await onEmailSubmit?.(email.trim(), password);
    } catch {
      setError("Email ya password check karo.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <main className="xclone-constellation-bg relative flex min-h-screen w-full items-stretch overflow-hidden px-4 py-5 sm:px-6 sm:py-7 text-slate-900">
      <div className="flex w-full flex-col lg:flex-row items-stretch gap-8 xl:gap-12">
        {/* Left Auth Panel */}
        <section className="flex w-full lg:w-[490px] xl:w-[530px] shrink-0 flex-col justify-between rounded-[28px] border border-white/30 ring-1 ring-black/5 bg-white/[0.97] px-8 py-9 sm:px-11 sm:py-12 text-slate-900 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.75)] backdrop-blur-xl">
          <div>
            <div className="mb-8 flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-950 text-lg font-black text-white shadow-sm">
                𝕏
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-950">
                  Happening now
                </h2>
                <p className="text-sm text-slate-500">Sign in to X Clone.</p>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div className="space-y-3.5">
              <button
                type="button"
                disabled={loading !== null}
                onClick={() => handleAction("demo", onDemoLogin)}
                className="w-full rounded-full bg-slate-950 px-5 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg active:translate-y-0 disabled:opacity-60 cursor-pointer"
              >
                {loading === "demo" ? "Opening demo..." : "One-Click Recruiter Demo"}
              </button>

              <button
                type="button"
                disabled={loading !== null}
                onClick={() => handleAction("google", onGoogleLogin)}
                className="w-full rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
              >
                {loading === "google" ? "Redirecting..." : "Continue with Google"}
              </button>
            </div>

            <div className="my-7 flex items-center gap-3.5">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium text-slate-400">or</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15"
              />
              <button
                type="submit"
                disabled={loading !== null}
                className="w-full rounded-full border border-slate-900 bg-white px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-950 hover:text-white disabled:opacity-60 cursor-pointer"
              >
                {loading === "email" ? "Signing in..." : "Sign in"}
              </button>
            </form>
          </div>

          <p className="mt-10 text-center text-xs text-slate-500">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={onCreateAccount}
              className="font-semibold text-slate-950 hover:underline cursor-pointer"
            >
              Create account
            </button>
          </p>
        </section>

        {/* Right Showcase */}
        <section className="flex min-w-0 flex-1 flex-col items-end justify-center px-2 py-4 lg:pr-2 xl:pr-4 text-right">
          <div className="relative flex w-full -translate-y-5 sm:-translate-y-7 xl:-translate-y-8 items-center justify-end">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-20 rounded-full bg-white/55 blur-3xl"
            />
            <svg
              viewBox="0 0 120 120"
              preserveAspectRatio="xMidYMid meet"
              className="relative h-[30rem] w-[26rem] sm:h-[38rem] sm:w-[34rem] xl:h-[46rem] xl:w-[44rem] text-neutral-950 drop-shadow-[0_24px_38px_rgba(15,23,42,0.22)]"
              fill="none"
              aria-label="X"
            >
              <path
                d="M14 14H41L62 46L85 14H108L73 60L109 106H82L60 74L35 106H12L49 59L14 14Z"
                fill="currentColor"
              />
            </svg>
          </div>
        </section>
      </div>
    </main>
  );
}
