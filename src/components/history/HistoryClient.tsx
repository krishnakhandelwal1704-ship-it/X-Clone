"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { RichText } from "@/components/post/RichText";

interface HistoryPost {
  id: string;
  text: string;
  createdAt: string;
}

interface HistoryPayload {
  posts: HistoryPost[];
  replies: HistoryPost[];
  likes: Array<{ post: HistoryPost }>;
  reposts: Array<{ post: HistoryPost }>;
  bookmarks: Array<{ post: HistoryPost }>;
}

const EMPTY: HistoryPayload = {
  posts: [],
  replies: [],
  likes: [],
  reposts: [],
  bookmarks: [],
};

type TabKey = "bookmarks" | "likes" | "posts" | "replies" | "reposts";

export function HistoryClient() {
  const router = useRouter();
  const [data, setData] = useState<HistoryPayload>(EMPTY);
  const [tab, setTab] = useState<TabKey>("bookmarks");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/history", { cache: "no-store" });
      if (res.ok) {
        const d: HistoryPayload = await res.json();
        setData({ ...EMPTY, ...d });
      }
    } catch {
      // keep existing state on transient error
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory(false);

    const onFocus = () => void loadHistory(true);
    const onVisibility = () => {
      if (document.visibilityState === "visible") void loadHistory(true);
    };
    const timer = window.setInterval(() => void loadHistory(true), 8000);

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [loadHistory]);

  const rawItems: HistoryPost[] =
    tab === "likes"
      ? data.likes.map((x) => x.post)
      : tab === "posts"
        ? data.posts
        : tab === "replies"
          ? data.replies
          : tab === "reposts"
            ? data.reposts.map((x) => x.post)
            : data.bookmarks.map((x) => x.post);

  const q = query.trim().toLowerCase();
  const items = q
    ? rawItems.filter((item) => item.text.toLowerCase().includes(q))
    : rawItems;

  return (
    <AppShell>
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-4">
            <Link
              href="/home"
              className="rounded-full px-2.5 py-1 text-sm font-bold text-zinc-800 hover:bg-[#16181c]"
              aria-label="Back"
            >
              ←
            </Link>
            <h1 className="text-lg font-extrabold text-zinc-950">History</h1>
          </div>
          <button
            type="button"
            onClick={() => void loadHistory(false)}
            className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-semibold text-zinc-700 hover:bg-[#16181c]"
          >
            Refresh
          </button>
        </div>

        <div className="px-4 pb-2.5">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search history"
            className="w-full rounded-full border border-zinc-200 bg-zinc-50 px-4 py-1.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-5 border-t border-zinc-100 text-xs font-bold">
          {(
            [
              ["bookmarks", "Bookmarks"],
              ["likes", "Likes"],
              ["posts", "Posts"],
              ["replies", "Replies"],
              ["reposts", "Reposts"],
            ] as const
          ).map(([key, label]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`relative py-3 text-center transition hover:bg-[#16181c] ${
                  active ? "text-zinc-950" : "text-zinc-500"
                }`}
              >
                {label}
                {active && (
                  <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-sky-500" />
                )}
              </button>
            );
          })}
        </div>
      </header>

      <div className="divide-y divide-zinc-100">
        {loading ? (
          <p className="p-8 text-center text-sm text-zinc-400">Loading history...</p>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-bold text-zinc-900">Nothing in {tab} yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Bookmark, like, reply, or post on{" "}
              <Link href="/home" className="text-sky-600 hover:underline">
                Home
              </Link>{" "}
              — it will appear here automatically.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              role="link"
              tabIndex={0}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) return;
                router.push(`/post/${item.id}`);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  router.push(`/post/${item.id}`);
                }
              }}
              className="block cursor-pointer px-4 py-3.5 transition hover:bg-[#16181c]"
            >
              <div className="text-sm text-zinc-900">
                <RichText text={item.text} />
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                {new Date(item.createdAt).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
