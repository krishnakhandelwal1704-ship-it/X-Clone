"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReplyComposer({ parentId }: { parentId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), parentId }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Could not post reply");
        return;
      }
      setText("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex gap-2 border-b border-zinc-200 p-4">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Post your reply..."
        maxLength={280}
        className="flex-1 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm outline-none focus:border-sky-400 focus:bg-white"
      />
      <button
        type="submit"
        disabled={loading || !text.trim()}
        className="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:opacity-40"
      >
        {loading ? "..." : "Reply"}
      </button>
      {error && <span className="self-center text-xs text-rose-600">{error}</span>}
    </form>
  );
}
