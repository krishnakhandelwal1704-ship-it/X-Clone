"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedUsername = username
        .trim()
        .toLowerCase()
        .replace(/^@+/, "");

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          username: normalizedUsername,
          email: normalizedEmail,
          password,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        return;
      }

      const authRes = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
      });

      if (authRes?.error) {
        router.push("/login");
        return;
      }

      router.push("/home");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-10 text-zinc-950">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-sm font-semibold text-zinc-700 transition hover:bg-[#16181c] hover:text-zinc-950"
              aria-label="Back to login"
              title="Back to login"
            >
              ←
            </Link>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-950 text-lg font-black text-white">
              𝕏
            </div>
          </div>
          <Link
            href="/login"
            className="text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
          >
            Sign in
          </Link>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500">
          Join the timeline in seconds.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
          />
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 8 characters)"
            className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-950"
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>

          {error ? (
            <p className="pt-1 text-xs font-medium text-rose-600">{error}</p>
          ) : null}
        </form>
      </div>
    </main>
  );
}
