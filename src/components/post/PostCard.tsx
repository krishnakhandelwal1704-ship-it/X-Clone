"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RichText } from "@/components/post/RichText";

export interface PostMedia {
  id: string;
  url: string;
  alt?: string | null;
}

export interface FeedPost {
  id: string;
  userId?: string;
  text: string;
  createdAt: string;
  user: { id: string; name: string; username: string };
  media?: PostMedia[];
  _count?: { likes: number; reposts: number; replies: number };
  viewerLiked?: boolean;
  viewerReposted?: boolean;
  viewerBookmarked?: boolean;
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function PostCard({
  post,
  currentUserId,
  onDeleted,
}: {
  post: FeedPost;
  currentUserId?: string;
  onDeleted?: (id: string) => void;
}) {
  const router = useRouter();
  const [likes, setLikes] = useState(post._count?.likes ?? 0);
  const [reposts, setReposts] = useState(post._count?.reposts ?? 0);
  const [liked, setLiked] = useState(Boolean(post.viewerLiked));
  const [reposted, setReposted] = useState(Boolean(post.viewerReposted));
  const [bookmarked, setBookmarked] = useState(Boolean(post.viewerBookmarked));
  const [busy, setBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const canDelete = Boolean(
    currentUserId && (post.userId === currentUserId || post.user.id === currentUserId)
  );
  const media = post.media ?? [];

  async function toggleAction(
    kind: "like" | "repost" | "bookmark",
    url: string,
    onSuccess: (data: Record<string, unknown>) => void
  ) {
    if (busy) return;
    setBusy(kind);
    setFeedback(null);
    try {
      const res = await fetch(url, { method: "POST" });
      if (res.status === 401) {
        setFeedback("Sign in to interact");
        return;
      }
      if (!res.ok) {
        setFeedback("Action failed");
        return;
      }
      const data = (await res.json()) as Record<string, unknown>;
      onSuccess(data);
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete() {
    if (busy) return;
    setBusy("delete");
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      if (res.ok) {
        onDeleted?.(post.id);
      }
    } finally {
      setBusy(null);
    }
  }

  function handleCardClick(e: React.MouseEvent<HTMLElement>) {
    const target = e.target as HTMLElement;
    if (target.closest("a, button")) return;
    router.push(`/post/${post.id}`);
  }

  return (
    <article
      onClick={handleCardClick}
      className="flex cursor-pointer gap-3 border-b border-zinc-200/80 px-4 py-4 transition hover:bg-[#16181c]"
    >
      <Link
        href={`/${post.user.username}`}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 text-sm font-bold text-white shadow-sm"
      >
        {post.user.name.slice(0, 1).toUpperCase()}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 text-sm">
            <Link
              href={`/${post.user.username}`}
              className="truncate font-bold text-zinc-950 hover:underline"
            >
              {post.user.name}
            </Link>
            <span className="text-xs text-sky-500">✔</span>
            <span className="truncate text-zinc-500">@{post.user.username}</span>
            <span className="text-zinc-400">·</span>
            <Link href={`/post/${post.id}`} className="shrink-0 text-xs text-zinc-500 hover:underline">
              {formatTime(post.createdAt)}
            </Link>
          </div>
          {canDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy === "delete"}
              className="rounded-full px-2 py-0.5 text-xs font-medium text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
            >
              Delete
            </button>
          )}
        </div>

        <div className="mt-1 text-[15px] leading-relaxed text-zinc-900">
          <RichText text={post.text} />
        </div>

        {media.length > 0 && (
          <div
            className={`mt-3 grid gap-1.5 overflow-hidden rounded-2xl border border-zinc-200/90 shadow-2xs ${
              media.length === 1 ? "grid-cols-1" : "grid-cols-2"
            }`}
          >
            {media.slice(0, 4).map((m) => (
              <img
                key={m.id}
                src={m.url}
                alt={m.alt || "Post media"}
                className={`w-full object-cover ${media.length === 1 ? "max-h-[360px]" : "h-48"}`}
                loading="lazy"
              />
            ))}
          </div>
        )}

        {feedback && <p className="mt-1.5 text-xs font-medium text-amber-600">{feedback}</p>}

        <div className="mt-3 flex max-w-md flex-wrap items-center justify-between gap-1 text-xs font-medium text-zinc-500">
          <Link
            href={`/post/${post.id}`}
            className="rounded-full px-2.5 py-1 transition hover:bg-sky-50 hover:text-sky-600"
          >
            Reply · {post._count?.replies ?? 0}
          </Link>
          <button
            type="button"
            disabled={busy === "repost"}
            onClick={() =>
              toggleAction("repost", `/api/posts/${post.id}/repost`, (data) => {
                setReposted(Boolean(data.reposted));
                if (typeof data.count === "number") setReposts(data.count);
              })
            }
            className={`rounded-full px-2.5 py-1 transition ${
              reposted
                ? "bg-emerald-50 font-semibold text-emerald-600"
                : "hover:bg-emerald-50 hover:text-emerald-600"
            }`}
          >
            Repost · {reposts}
          </button>
          <button
            type="button"
            disabled={busy === "like"}
            onClick={() =>
              toggleAction("like", `/api/posts/${post.id}/like`, (data) => {
                setLiked(Boolean(data.liked));
                if (typeof data.count === "number") setLikes(data.count);
              })
            }
            className={`rounded-full px-2.5 py-1 transition ${
              liked
                ? "bg-rose-50 font-semibold text-rose-600"
                : "hover:bg-rose-50 hover:text-rose-600"
            }`}
          >
            Like · {likes}
          </button>
          <button
            type="button"
            disabled={busy === "bookmark"}
            onClick={() =>
              toggleAction("bookmark", `/api/posts/${post.id}/bookmark`, (data) => {
                setBookmarked(Boolean(data.bookmarked));
              })
            }
            className={`rounded-full px-2.5 py-1 transition ${
              bookmarked
                ? "bg-sky-50 font-semibold text-sky-600"
                : "hover:bg-sky-50 hover:text-sky-600"
            }`}
          >
            {bookmarked ? "Saved" : "Save"}
          </button>
        </div>
      </div>
    </article>
  );
}
