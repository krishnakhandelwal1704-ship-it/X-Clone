"use client";

import { PostRevisionsModal } from "@/components/post/PostRevisionsModal";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RichText } from "@/components/post/RichText";

interface PostAuthor {
  id: string;
  name: string;
  username: string;
  avatarUrl?: string | null;
}

interface ThreadPost {
  id: string;
  text: string;
  createdAt: string;
  editedAt: string | null;
  user: PostAuthor;
  media?: Array<{ id: string; url: string; alt?: string | null }>;
  counts: {
    likes: number;
    reposts: number;
    bookmarks: number;
    replies: number;
    quotes: number;
  };
}

export function PostDetailClient({
  viewerId,
  post,
  initialReplies,
}: {
  viewerId: string | null;
  post: ThreadPost;
  initialReplies: ThreadPost[];
}) {
  const router = useRouter();
  const [currentPost, setCurrentPost] = useState(post);
  const [replies, setReplies] = useState<ThreadPost[]>(initialReplies);
  const [replyTargetId, setReplyTargetId] = useState<string>(post.id);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.text);
  const [summary, setSummary] = useState<string | null>(null);
  const [analyticsText, setAnalyticsText] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [showRevisions, setShowRevisions] = useState(false);

  const isOwner = Boolean(viewerId && viewerId === currentPost.user.id);

  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed, parentId: replyTargetId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusMsg(data.error || "Reply failed (sign in first).");
        return;
      }
      const created: ThreadPost = {
        id: data.post?.id ?? String(Date.now()),
        text: trimmed,
        createdAt: new Date().toISOString(),
        editedAt: null,
        user: data.post?.user ?? {
          id: viewerId ?? "me",
          name: "You",
          username: "you",
        },
        counts: { likes: 0, reposts: 0, bookmarks: 0, replies: 0, quotes: 0 },
      };
      setReplies((prev) => [...prev, created]);
      setReplyText("");
      setReplyTargetId(post.id);
      setStatusMsg("Reply posted.");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleEngagement(type: "like" | "repost" | "bookmark") {
    const endpoint =
      type === "like"
        ? `/api/posts/${currentPost.id}/like`
        : type === "repost"
          ? `/api/posts/${currentPost.id}/repost`
          : `/api/posts/${currentPost.id}/bookmark`;
    const res = await fetch(endpoint, { method: "POST" });
    if (!res.ok) {
      setStatusMsg("Sign in to interact with posts.");
      return;
    }
    setStatusMsg(`${type[0].toUpperCase()}${type.slice(1)} updated.`);
    router.refresh();
  }

  async function handleQuote() {
    const quoteComment = window.prompt("Add your quote comment:");
    if (!quoteComment?.trim()) return;
    const res = await fetch(`/api/posts/${currentPost.id}/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: quoteComment.trim() }),
    });
    setStatusMsg(res.ok ? "Quote post published." : "Quote failed.");
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/posts/${currentPost.id}/edit`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: editText.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatusMsg(data.error || "Edit failed.");
      return;
    }
    setCurrentPost((prev) => ({ ...prev, text: editText.trim(), editedAt: new Date().toISOString() }));
    setEditing(false);
    setStatusMsg("Post updated.");
  }

  async function loadSummary() {
    const res = await fetch(`/api/posts/${currentPost.id}/summary`);
    if (res.ok) {
      const data = await res.json();
      setSummary(data.summary || "No summary available.");
    }
  }

  async function loadAnalytics() {
    const res = await fetch(`/api/posts/${currentPost.id}/analytics`);
    if (res.ok) {
      const data = await res.json();
      setAnalyticsText(
        `Impressions: ${data.impressions} · Engagements: ${data.engagements} · Rate: ${data.engagementRate}%`
      );
    }
  }

  async function reportPost() {
    const reason = window.prompt("Why are you reporting this post?");
    if (!reason?.trim()) return;
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: currentPost.id, reason: reason.trim() }),
    });
    setStatusMsg(res.ok ? "Report sent to Admin queue." : "Could not submit report.");
  }

  return (
    <div>
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full px-2.5 py-1 text-sm font-bold hover:bg-[#16181c]"
        >
          ←
        </button>
        <h1 className="text-lg font-extrabold text-zinc-950">Post</h1>
      </header>

      <article className="border-b border-zinc-200 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <Link href={`/${currentPost.user.username}`} className="font-bold text-zinc-950 hover:underline">
              {currentPost.user.name}
            </Link>
            <p className="text-xs text-zinc-500">@{currentPost.user.username}</p>
          </div>
          {isOwner && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-semibold text-zinc-700 hover:bg-[#16181c]"
              >
                {editing ? "Close edit" : "Edit (30m)"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch(`/api/posts/${currentPost.id}`, { method: "DELETE" });
                  if (res.ok) {
                    router.push("/home");
                    router.refresh();
                  } else {
                    setStatusMsg("Could not delete post.");
                  }
                }}
                className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <form onSubmit={saveEdit} className="mt-3 space-y-2">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-zinc-300 p-2.5 text-sm outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              className="rounded-full bg-zinc-950 px-4 py-1.5 text-xs font-bold text-white"
            >
              Save edit
            </button>
          </form>
        ) : (
          <div className="mt-3 text-[16px] leading-relaxed text-zinc-900">
            <RichText text={currentPost.text} />
            {currentPost.editedAt && (
              <button
                type="button"
                onClick={() => setShowRevisions(true)}
                className="ml-2 text-xs text-sky-600 hover:underline"
              >
                (Edited)
              </button>
            )}
          </div>
        )}

        {currentPost.media && currentPost.media.length > 0 && (
          <div className="mt-3 space-y-2">
            {currentPost.media.map((m) => (
              <img
                key={m.id}
                src={m.url}
                alt={m.alt || "Post media"}
                className="max-h-96 w-full rounded-2xl border border-zinc-200 object-cover"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/images/default-avatar.svg"; }} />
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setReplyTargetId(currentPost.id)}
            className="rounded-full bg-sky-50 px-3 py-1.5 text-sky-700 hover:bg-sky-100"
          >
            Reply · {replies.length})
          </button>
          <button
            type="button"
            onClick={() => void toggleEngagement("like")}
            className="rounded-full border border-zinc-200 px-3 py-1.5 text-zinc-700 hover:bg-[#16181c]"
          >
            Like · {currentPost.counts.likes})
          </button>
          <button
            type="button"
            onClick={() => void toggleEngagement("repost")}
            className="rounded-full border border-zinc-200 px-3 py-1.5 text-zinc-700 hover:bg-[#16181c]"
          >
            Repost · {currentPost.counts.reposts})
          </button>
          <button
            type="button"
            onClick={() => void handleQuote()}
            className="rounded-full border border-zinc-200 px-3 py-1.5 text-zinc-700 hover:bg-[#16181c]"
          >
            Quote
          </button>
          <button
            type="button"
            onClick={() => void toggleEngagement("bookmark")}
            className="rounded-full border border-zinc-200 px-3 py-1.5 text-zinc-700 hover:bg-[#16181c]"
          >
            Bookmark
          </button>
          <button
            type="button"
            onClick={() => void loadSummary()}
            className="rounded-full border border-zinc-200 px-3 py-1.5 text-zinc-700 hover:bg-[#16181c]"
          >
            AI Summary
          </button>
          <button
            type="button"
            onClick={() => void loadAnalytics()}
            className="rounded-full border border-zinc-200 px-3 py-1.5 text-zinc-700 hover:bg-[#16181c]"
          >
            Analytics
          </button>
          <button
            type="button"
            onClick={() => void reportPost()}
            className="rounded-full border border-rose-200 px-3 py-1.5 text-rose-700 hover:bg-rose-50"
          >
            Report
          </button>
        </div>

        {summary && (
          <div className="mt-3 rounded-xl bg-sky-50/70 p-3 text-xs text-zinc-800">
            <strong>Thread summary:</strong> {summary}
          </div>
        )}
        {analyticsText && (
          <div className="mt-2 rounded-xl bg-zinc-100 p-3 text-xs font-medium text-zinc-800">
            {analyticsText}
          </div>
        )}
        {statusMsg && (
          <p className="mt-2 text-xs font-semibold text-emerald-700">{statusMsg}</p>
        )}
      </article>

      {/* Reply Composer */}
      <form onSubmit={submitReply} className="border-b border-zinc-200 p-4">
        <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
          <span>
            Replying to{" "}
            <strong className="text-zinc-800">
              {replyTargetId === currentPost.id ? `@${currentPost.user.username}` : "thread reply"}
            </strong>
          </span>
          {replyTargetId !== currentPost.id && (
            <button
              type="button"
              onClick={() => setReplyTargetId(currentPost.id)}
              className="text-sky-600 hover:underline"
            >
              Reset to root post
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <input
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Post your reply"
            className="flex-1 rounded-full border border-zinc-300 px-4 py-2 text-sm outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            disabled={submitting || !replyText.trim()}
            className="rounded-full bg-zinc-950 px-5 py-2 text-sm font-bold text-white disabled:opacity-40"
          >
            {submitting ? "Replying..." : "Reply"}
          </button>
        </div>
      </form>

      {/* Replies List (any user or post owner can click Reply back) */}
      <div className="divide-y divide-zinc-100">
        {replies.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-400">No replies yet. Start the conversation.</p>
        ) : (
          replies.map((r) => (
            <div key={r.id} className="p-4">
              <div className="flex items-center justify-between">
                <Link href={`/${r.user.username}`} className="text-sm font-bold text-zinc-950 hover:underline">
                  {r.user.name}{" "}
                  <span className="font-normal text-zinc-500">@{r.user.username}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setReplyTargetId(r.id)}
                  className="rounded-full px-2.5 py-1 text-xs font-semibold text-sky-600 hover:bg-sky-50"
                >
                  Reply back
                </button>
              </div>
              <div className="mt-1.5 text-sm text-zinc-800">
                <RichText text={r.text} />
              </div>
            </div>
          ))
        )}
      </div>
          {showRevisions && (
        <PostRevisionsModal postId={currentPost.id} onClose={() => setShowRevisions(false)} />
      )}
    </div>
  );
}
