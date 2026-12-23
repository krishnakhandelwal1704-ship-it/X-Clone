"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useEffect, useState, type FormEvent } from "react";

const INPUT_STYLE = {
  backgroundColor: "#faf8f5",
  color: "#111111",
  WebkitTextFillColor: "#111111",
  borderColor: "#c9c2b6",
} as const;

export default function LoginPage() {
  const router = useRouter();
  useEffect(() => {
    document.body.setAttribute("data-login-page", "true");
    return () => {
      document.body.removeAttribute("data-login-page");
    };
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });
      if (!res || res.error) {
        setError("Invalid credentials");
        return;
      }
      document.body.removeAttribute("data-login-page");
      document.body.style.backgroundColor = "#000000";
      window.location.replace("/home");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (res.ok) {
        router.push("/home");
        router.refresh();
        return;
      }
      setError("Demo login unavailable right now.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-split-root">
      <div className="login-split-grid">
        <div className="login-left-pane">
          <div className="login-card-box">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5a554c]">
                Sign in
              </span>
              <Link
                href="/home"
                className="text-xs font-medium text-[#5a554c] hover:text-[#111111]"
              >
                Back to feed
              </Link>
            </div>

            <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-[#111111]">
              Happening now
            </h1>
            <p className="mt-1 text-sm text-[#5a554c]">Sign in to X Clone.</p>

            <div className="mt-7 space-y-3.5">
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="w-full rounded-full border border-[#c9c2b6] bg-[#faf8f5] px-4 py-2.5 text-sm font-bold text-[#111111] transition hover:bg-[#efeae2] disabled:opacity-50"
              >
                One-Click Recruiter Demo
              </button>

              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/home" })}
                disabled={loading}
                className="flex w-full items-center justify-center rounded-full border border-[#c9c2b6] bg-[#e2ddd4] px-4 py-2.5 text-sm font-bold text-[#111111] transition hover:bg-[#d7d1c6] disabled:opacity-50"
              >
                Continue with Google
              </button>
            </div>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#d6d0c4]" />
              <span className="text-xs text-[#5a554c]">or</span>
              <div className="h-px flex-1 bg-[#d6d0c4]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <input
                type="email" data-login-input="true"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                style={INPUT_STYLE}
              />
              <input
                type="password" data-login-input="true"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                style={INPUT_STYLE}
              />

              {error && (
                <p className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full rounded-full bg-[#1d9bf0] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1a8cd8] disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#5a554c]">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-semibold text-[#1d9bf0] hover:underline">
                Sign up
              </Link>
            </p>
          </div>
        </div>

        <div className="login-right-pane">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{
              width: "min(76vw, 540px)",
              height: "min(76vh, 540px)",
              fill: "#0b0b0b",
            }}
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </div>
      </div>
    </main>
  );
}
